import React, { useState } from 'react';
import { TbMail } from 'react-icons/tb';
import { ActionIcon, Button, type ActionIconProps, type ButtonProps } from '@mantine/core';
import { notifications } from '@mantine/notifications';

export interface ResendEmailButtonProps {
  userId: string;
  userEmail: string;
  hideText?: boolean;
}

export const ResendEmailButton: React.FC<ResendEmailButtonProps> = ({
  userId,
  userEmail,
  hideText = false,
}) => {
  const [loading, setLoading] = useState(false);

  const handleResendEmail = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/resend-signup-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, email: userEmail }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to resend email');
      }

      notifications.show({
        title: 'Email sent',
        message: `Signup email has been resent to ${userEmail}`,
        color: 'green',
      });
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: error instanceof Error ? error.message : 'Failed to resend email',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  if (hideText) {
    return (
      <ActionIcon
        variant="subtle"
        color="blue"
        onClick={handleResendEmail}
        disabled={loading}
        loading={loading}
        title="Resend signup email"
      >
        <TbMail size={18} />
      </ActionIcon>
    );
  }

  return (
    <Button
      variant="subtle"
      color="blue"
      onClick={handleResendEmail}
      disabled={loading}
      loading={loading}
      leftSection={<TbMail size={18} />}
    >
      Resend Email
    </Button>
  );
};