package main

import (
	"log/slog"
	"os"
)

func main() {
	if err := run(); err != nil {
		slog.Error("app failed", "error", err)
		os.Exit(1)
	}
	slog.Info("app exited")
}

func run() error {
	slog.Info("app running")
	return nil
}
