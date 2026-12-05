package dispatcher

import (
	"context"
	"fmt"
	"log/slog"

	"connectrpc.com/connect/v2"

	v1 "orchestrator/internal/gen/v1"
	v1connect "orchestrator/internal/gen/v1/v1connect"
	"orchestrator/internal/worker"
)

// Service implements the orchestrator.v1.Dispatcher Connect handler on top of
// the worker manager.
type Service struct {
	v1connect.UnimplementedDispatcherHandler
	manager *worker.Manager
}

// New creates a Dispatcher service backed by the given manager.
func New(manager *worker.Manager) *Service {
	return &Service{manager: manager}
}

// Spin starts a new runner container.
func (s *Service) Spin(ctx context.Context, _ *v1.SpinRequest) (*v1.SpinResponse, error) {
	if err := s.manager.Spin(ctx); err != nil {
		return nil, connect.NewError(connect.CodeInternal, fmt.Sprintf("spin runner: %v", err))
	}
	return &v1.SpinResponse{}, nil
}

// Kill force-removes the runner container with the given ID.
func (s *Service) Kill(ctx context.Context, req *v1.KillRequest) (*v1.KillResponse, error) {
	if req.GetId() == "" {
		return nil, connect.NewError(connect.CodeInvalidArgument, "id is required")
	}
	if err := s.manager.Kill(ctx, req.GetId()); err != nil {
		return nil, connect.NewError(connect.CodeNotFound, fmt.Sprintf("kill runner: %v", err))
	}
	return &v1.KillResponse{}, nil
}

// Monitor streams runner states on every state change and every tick.
func (s *Service) Monitor(ctx context.Context, _ *v1.MonitorRequest, stream v1connect.DispatcherMonitorServerStream) error {
	if err := s.sendStatus(ctx, stream); err != nil {
		return err
	}
	for ctx.Err() == nil {
		s.manager.WaitForChange(ctx)
		if ctx.Err() != nil {
			return context.Canceled
		}
		if err := s.sendStatus(ctx, stream); err != nil {
			return err
		}
	}
	return context.Canceled
}

func (s *Service) sendStatus(ctx context.Context, stream v1connect.DispatcherMonitorServerStream) error {
	containers, err := s.manager.Status(ctx)
	if err != nil {
		return connect.NewError(connect.CodeInternal, fmt.Sprintf("list runners: %v", err))
	}
	status := &v1.StatusResponse{}
	for _, c := range containers {
		status.Runners = append(status.Runners, &v1.Runner{
			Id:    c.ID,
			State: string(c.State),
		})
	}
	if err := stream.Send(status); err != nil {
		return fmt.Errorf("send status: %w", err)
	}
	slog.Debug("sent status", "runners", len(status.Runners))
	return nil
}
