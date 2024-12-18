import React from 'react';
import { TbIndentDecrease, TbIndentIncrease, TbMenu2 } from 'react-icons/tb';
import { ActionIcon } from '@mantine/core';
import { useThemedLayoutContext } from '@/hooks/admin';

export const HamburgerMenu: React.FC = () => {
  const {
    siderCollapsed,
    setSiderCollapsed,
    mobileSiderOpen,
    setMobileSiderOpen,
  } = useThemedLayoutContext();

  return (
    <>
      <ActionIcon
        visibleFrom="md"
        variant="subtle"
        color="gray"
        style={{
          border: 'none',
        }}
        size="lg"
        onClick={() => setSiderCollapsed(!siderCollapsed)}
      >
        {siderCollapsed ? (
          <TbIndentIncrease size={20} />
        ) : (
          <TbIndentDecrease size={20} />
        )}
      </ActionIcon>
      <ActionIcon
        hiddenFrom="md"
        variant="subtle"
        color="gray"
        style={{
          border: 'none',
        }}
        size="lg"
        onClick={() => setMobileSiderOpen(!mobileSiderOpen)}
      >
        <TbMenu2 size={20} />
      </ActionIcon>
    </>
  );
};
