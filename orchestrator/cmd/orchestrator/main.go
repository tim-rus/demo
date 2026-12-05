package orchestrator

import (
	"log/slog"
	"os"
)

func main() {
	if err := run(); err != nil {
		slog.Error("app failed", "error", err)
		os.Exit(1)
	}
}

func run() error {
	return nil
}
