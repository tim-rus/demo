package main

import (
	"context"
	"log/slog"
	"os"
	"os/signal"
	"syscall"
	"time"
)

const shutdownTimeout = 5 * time.Second

func main() {
	if err := app(); err != nil {
		slog.Error("app failed", "error", err)
		os.Exit(1)
	}
}

func app() error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	err := run(ctx)

	shutdownCtx, cancel := context.WithTimeout(context.Background(), shutdownTimeout)
	defer cancel()
	if shutdownErr := shutdown(shutdownCtx); shutdownErr != nil {
		slog.Error("shutdown failed", "error", shutdownErr)
	}

	return err
}

func run(ctx context.Context) error {
	<-ctx.Done()
	return nil
}

func shutdown(ctx context.Context) error {
	// Close orchestrator resources here as they are added.
	return nil
}
