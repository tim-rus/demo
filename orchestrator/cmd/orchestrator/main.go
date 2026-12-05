package main

import (
	"context"
	"log/slog"
	"os"
	"os/signal"
	"syscall"
	"time"

	"orchestrator/internal/config"
	"orchestrator/internal/worker"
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

	if err := manager.Reconcile(ctx); err != nil {
		return err
	}

	<-ctx.Done()
	stopCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if err := manager.StopAll(stopCtx); err != nil {
		return err
	}
	return nil
}
