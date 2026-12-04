import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Pagination } from 'antd';
import { useState } from 'react';

function PaginationDemo() {
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(20);

  return (
    <div className="flex flex-col gap-4">
      <Pagination
        current={page}
        pageSize={pageSize}
        total={145}
        showSizeChanger
        showTotal={(total, range) => `${range[0]}-${range[1]} de ${total} registros (ejemplo)`}
        onChange={(nextPage, nextSize) => {
          setPage(nextPage);
          setPageSize(nextSize);
        }}
      />
      <Pagination current={1} total={40} disabled />
    </div>
  );
}

const meta: Meta<typeof Pagination> = {
  title: 'Componentes/Datos/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Cuándo usarlo:** listados con paginación del lado del servidor (`page` y `pageSize` del contrato OpenAPI). Respeta el locale español provisto por `ConfigProvider`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const PaginadoDeGrilla: Story = {
  render: () => <PaginationDemo />,
};
