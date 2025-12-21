import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ChatAssistant from '../ChatAssistant';

describe('ChatAssistant', () => {
  beforeEach(() => {
    fetch.mockReset();
  });

  it('should render the chat toggle button', () => {
    render(<ChatAssistant />);
    
    const toggleButton = screen.getByRole('button', { name: /open chat/i });
    expect(toggleButton).toBeInTheDocument();
  });

  it('should open chat window when toggle is clicked', async () => {
    render(<ChatAssistant />);
    
    const toggleButton = screen.getByRole('button', { name: /open chat/i });
    await userEvent.click(toggleButton);
    
    expect(screen.getByText('Soma Assistant')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ask me anything...')).toBeInTheDocument();
  });

  it('should display initial greeting message', async () => {
    render(<ChatAssistant />);
    
    const toggleButton = screen.getByRole('button', { name: /open chat/i });
    await userEvent.click(toggleButton);
    
    expect(screen.getByText(/I'm your Soma assistant/i)).toBeInTheDocument();
  });

  it('should send message and display response', async () => {
    const mockResponse = {
      message: 'I can help you with that!',
      conversationId: 'test-conv-123',
      success: true
    };

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    });

    render(<ChatAssistant />);
    
    // Open chat
    const toggleButton = screen.getByRole('button', { name: /open chat/i });
    await userEvent.click(toggleButton);
    
    // Type message
    const input = screen.getByPlaceholderText('Ask me anything...');
    await userEvent.type(input, 'How do I transfer a playlist?');
    
    // Submit
    const submitButton = screen.getByRole('button', { name: '' });
    await userEvent.click(submitButton);

    // Wait for response
    expect(await screen.findByText('I can help you with that!')).toBeInTheDocument();
  });

  it('should close chat when close button is clicked', async () => {
    render(<ChatAssistant />);
    
    // Open chat
    const toggleButton = screen.getByRole('button', { name: /open chat/i });
    await userEvent.click(toggleButton);
    
    expect(screen.getByText('Soma Assistant')).toBeInTheDocument();
    
    // Close chat
    const closeButton = screen.getByRole('button', { name: /close chat/i });
    await userEvent.click(closeButton);
    
    expect(screen.queryByText('Soma Assistant')).not.toBeInTheDocument();
  });

  it('should clear input after sending message', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Response', conversationId: '123', success: true })
    });

    render(<ChatAssistant />);
    
    const toggleButton = screen.getByRole('button', { name: /open chat/i });
    await userEvent.click(toggleButton);
    
    const input = screen.getByPlaceholderText('Ask me anything...');
    await userEvent.type(input, 'Test message');
    
    expect(input).toHaveValue('Test message');
    
    fireEvent.submit(input.closest('form'));

    await waitFor(() => {
      expect(input).toHaveValue('');
    });
  });
});


