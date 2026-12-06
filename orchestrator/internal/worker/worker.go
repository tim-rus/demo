package worker

import (
	"context"
	"fmt"
	"log/slog"
	"strings"

	"github.com/moby/moby/api/types/container"
	"github.com/moby/moby/client"

	"orchestrator/internal/config"
)

const (
	managedLabel = "com.orchestrator.managed"
	roleLabel    = "com.orchestrator.role"
	runnerRole   = "runner"
	// minRunnersOnStartup is the number of runners Reconcile keeps running.
	minRunnersOnStartup = 1
)

// Manager reconciles runner containers on the local Docker host.
type Manager struct {
	client *client.Client
	config config.Config
	watch  chan struct{}
}

// New creates a worker manager backed by the Docker SDK.
func New(cfg config.Config) (*Manager, error) {
	cli, err := client.New(client.FromEnv)
	if err != nil {
		return nil, fmt.Errorf("create docker client: %w", err)
	}
	return &Manager{
		client: cli,
		config: cfg,
		watch:  make(chan struct{}, 1),
	}, nil
}

// Close releases the Docker client resources.
func (m *Manager) Close() error {
	return m.client.Close()
}

// notify wakes Monitor streams after a state change.
func (m *Manager) notify() {
	select {
	case m.watch <- struct{}{}:
	default:
	}
}

// StopAll stops all managed runner containers.
func (m *Manager) StopAll(ctx context.Context) error {
	containers, err := m.list(ctx)
	if err != nil {
		return err
	}
	for _, c := range containers {
		if c.State != container.StateRunning {
			continue
		}
		if _, err := m.client.ContainerStop(ctx, c.ID, client.ContainerStopOptions{}); err != nil {
			return fmt.Errorf("stop runner container %s: %w", c.ID, err)
		}
		slog.Info("stopped runner container", "id", c.ID)
	}
	return nil
}

// Reconcile starts or removes runner containers to keep the active count
// within the configured limit, and keeps one runner running on startup.
func (m *Manager) Reconcile(ctx context.Context) error {
	containers, err := m.list(ctx)
	if err != nil {
		return err
	}

	running := make([]container.Summary, 0, len(containers))
	for _, candidate := range containers {
		if candidate.State != container.StateRunning {
			if err := m.remove(ctx, candidate.ID); err != nil {
				return err
			}
			continue
		}
		running = append(running, candidate)
	}

	if len(running) > m.config.WorkersLimit {
		for _, excess := range running[m.config.WorkersLimit:] {
			if err := m.remove(ctx, excess.ID); err != nil {
				return err
			}
		}
		running = running[:m.config.WorkersLimit]
	}

	for i := len(running); i < minRunnersOnStartup; i++ {
		if err := m.start(ctx); err != nil {
			return err
		}
		running = append(running, container.Summary{})
	}

	slog.Info("reconciled runner containers", "running", len(running), "limit", m.config.WorkersLimit)

	m.notify()
	return nil
}

// Spin starts a new runner container.
func (m *Manager) Spin(ctx context.Context) error {
	if err := m.enforceLimit(ctx); err != nil {
		return err
	}
	if err := m.start(ctx); err != nil {
		return err
	}
	m.notify()
	return nil
}

// Kill force-removes the runner container with the given ID. Accepts both the
// full 64-character ID and a Docker-style short prefix.
func (m *Manager) Kill(ctx context.Context, id string) error {
	containers, err := m.list(ctx)
	if err != nil {
		return err
	}
	for _, c := range containers {
		if c.ID == id || strings.HasPrefix(c.ID, id) {
			if err := m.remove(ctx, c.ID); err != nil {
				return err
			}
			m.notify()
			return nil
		}
	}
	return fmt.Errorf("runner container %s not found", id)
}

// enforceLimit removes the oldest managed runners beyond WorkersLimit.
func (m *Manager) enforceLimit(ctx context.Context) error {
	containers, err := m.list(ctx)
	if err != nil {
		return err
	}
	running := make([]container.Summary, 0, len(containers))
	for _, c := range containers {
		if c.State == container.StateRunning {
			running = append(running, c)
		}
	}
	if len(running) < m.config.WorkersLimit {
		return nil
	}
	for _, excess := range running[:len(running)-m.config.WorkersLimit+1] {
		if err := m.remove(ctx, excess.ID); err != nil {
			return err
		}
	}
	return nil
}

// Status returns the ID and state of each managed runner container.
func (m *Manager) Status(ctx context.Context) ([]container.Summary, error) {
	return m.list(ctx)
}

// WaitForChange blocks until a state change happens or ctx is done.
func (m *Manager) WaitForChange(ctx context.Context) {
	select {
	case <-m.watch:
	case <-ctx.Done():
	}
}

func (m *Manager) list(ctx context.Context) ([]container.Summary, error) {
	filters := make(client.Filters).
		Add("label", managedLabel+"=true").
		Add("label", roleLabel+"="+runnerRole)
	result, err := m.client.ContainerList(ctx, client.ContainerListOptions{
		All:     true,
		Filters: filters,
	})
	if err != nil {
		return nil, fmt.Errorf("list runner containers: %w", err)
	}
	return result.Items, nil
}

func (m *Manager) start(ctx context.Context) error {
	result, err := m.client.ContainerCreate(ctx, client.ContainerCreateOptions{
		Config: &container.Config{
			Image: m.config.RunnerImage,
			Labels: map[string]string{
				managedLabel: "true",
				roleLabel:    runnerRole,
			},
		},
	})
	if err != nil {
		return fmt.Errorf("create runner container: %w", err)
	}
	for _, warning := range result.Warnings {
		slog.Warn("runner container warning", "id", result.ID, "warning", warning)
	}

	if _, err := m.client.ContainerStart(ctx, result.ID, client.ContainerStartOptions{}); err != nil {
		return fmt.Errorf("start runner container %s: %w", result.ID, err)
	}

	slog.Info("started runner container", "id", result.ID, "image", m.config.RunnerImage)
	return nil
}

func (m *Manager) remove(ctx context.Context, id string) error {
	if _, err := m.client.ContainerRemove(ctx, id, client.ContainerRemoveOptions{Force: true}); err != nil {
		return fmt.Errorf("remove runner container %s: %w", id, err)
	}
	slog.Info("removed runner container", "id", id)
	return nil
}

// Notify marks the closing channel; used by tests to wake WaitForChange.
func (m *Manager) Notify() {
	m.notify()
}
