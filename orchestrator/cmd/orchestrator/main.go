package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"connectrpc.com/connect/v2"
	"connectrpc.com/connect/v2/connecthttp"

	"orchestrator/internal/config"
	"orchestrator/internal/dispatcher"
	v1connect "orchestrator/internal/gen/v1/v1connect"
	"orchestrator/internal/worker"

	"github.com/nats-io/nats.go"
)

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stderr, nil)))

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	if err := run(ctx); err != nil {
		slog.Error("app failed", "error", err)
		os.Exit(1)
	}
	slog.Info("app exited")
}

func run(ctx context.Context) error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}

	manager, err := worker.New(cfg)
	if err != nil {
		return err
	}
	defer manager.Close()

	nc, err := nats.Connect(cfg.NatsURL, nats.MaxReconnects(-1), nats.ReconnectWait(2*time.Second))
	if err != nil {
		return fmt.Errorf("nats connect: %w", err)
	}
	defer nc.Close()
	slog.Info("nats connected", "url", cfg.NatsURL)

	if err := manager.Reconcile(ctx); err != nil {
		return err
	}

	mux := http.NewServeMux()
	server := connect.NewServer()
	v1connect.RegisterDispatcherHandler(server, dispatcher.New(manager))
	connecthttp.Mount(mux, server)

	addr := net.JoinHostPort(cfg.Host, strconv.Itoa(cfg.Port))
	protocols := new(http.Protocols)
	protocols.SetHTTP1(true)
	protocols.SetUnencryptedHTTP2(true)
	srv := &http.Server{
		Addr:      addr,
		Handler:   mux,
		Protocols: protocols,
	}
	errCh := make(chan error, 1)
	go func() {
		slog.Info("orchestrator listening", "addr", addr)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
	}()

	select {
	case err := <-errCh:
		stopCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()
		if stopErr := manager.StopAll(stopCtx); stopErr != nil {
			return errors.Join(err, stopErr)
		}
		return err
	case <-ctx.Done():
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		return err
	}
	if err := manager.StopAll(shutdownCtx); err != nil {
		return err
	}
	return nil
}
