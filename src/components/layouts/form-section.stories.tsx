import { zodResolver } from '@hookform/resolvers/zod';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button, Input } from 'antd';
import { CircleAlert } from 'lucide-react';
import { useId, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormSection } from './form-section';

const sectionSchema = z.object({
  code: z.string().trim().min(2, 'Ingresá al menos 2 caracteres.'),
  name: z.string().trim().min(1, 'La denominación es obligatoria.'),
  notes: z.string().optional(),
});

type SectionValues = z.infer<typeof sectionSchema>;

function FormSectionWithRhfDemo({ columns }: { columns: 1 | 2 }) {
  const baseId = useId();
  const [saved, setSaved] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<SectionValues>({
    resolver: zodResolver(sectionSchema),
    defaultValues: { code: '', name: '', notes: '' },
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit((values) => setSaved(`${values.code} — ${values.name}`))}
    >
      <FormSection
        title="Datos de ejemplo"
        description="React Hook Form mantiene el estado completo; FormSection solo agrupa visualmente."
        columns={columns}
      >
        <Controller
          name="code"
          control={control}
          render={({ field, fieldState }) => {
            const id = `${baseId}-code`;
            const errId = `${baseId}-code-err`;
            return (
              <div className="flex flex-col gap-1">
                <label htmlFor={id} className="font-medium text-fg">
                  Código (obligatorio)
                </label>
                <Input
                  {...field}
                  id={id}
                  status={fieldState.error ? 'error' : undefined}
                  aria-invalid={Boolean(fieldState.error)}
                  aria-describedby={fieldState.error ? errId : undefined}
                />
                {fieldState.error ? (
                  <p id={errId} role="alert" className="m-0 text-caption text-error">
                    <CircleAlert
                      size={14}
                      aria-hidden="true"
                      className="mr-1 inline align-text-bottom"
                    />
                    {fieldState.error.message}
                  </p>
                ) : null}
              </div>
            );
          }}
        />
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => {
            const id = `${baseId}-name`;
            const errId = `${baseId}-name-err`;
            return (
              <div className="flex flex-col gap-1">
                <label htmlFor={id} className="font-medium text-fg">
                  Denominación (obligatoria)
                </label>
                <Input
                  {...field}
                  id={id}
                  status={fieldState.error ? 'error' : undefined}
                  aria-invalid={Boolean(fieldState.error)}
                  aria-describedby={fieldState.error ? errId : undefined}
                />
                {fieldState.error ? (
                  <p id={errId} role="alert" className="m-0 text-caption text-error">
                    <CircleAlert
                      size={14}
                      aria-hidden="true"
                      className="mr-1 inline align-text-bottom"
                    />
                    {fieldState.error.message}
                  </p>
                ) : null}
              </div>
            );
          }}
        />
        <Controller
          name="notes"
          control={control}
          render={({ field }) => {
            const id = `${baseId}-notes`;
            return (
              <div className="flex flex-col gap-1 md:col-span-2">
                <label htmlFor={id} className="font-medium text-fg">
                  Observaciones
                </label>
                <Input.TextArea {...field} id={id} rows={2} />
              </div>
            );
          }}
        />
      </FormSection>

      <div className="flex items-center justify-between gap-2">
        <span className="text-caption text-fg-secondary" aria-live="polite">
          {saved ? `Validado: ${saved}` : ''}
        </span>
        <Button type="primary" htmlType="submit">
          Validar ejemplo
        </Button>
      </div>
    </form>
  );
}

const meta: Meta<typeof FormSection> = {
  title: 'Componentes empresariales/FormSection',
  component: FormSection,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'Agrupador semántico de secciones de formulario (`<section>` + encabezado asociado). No administra estado; los ejemplos integran React Hook Form + Zod.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof FormSection>;

export const DosColumnas: Story = {
  render: () => <FormSectionWithRhfDemo columns={2} />,
};

export const UnaColumna: Story = {
  render: () => <FormSectionWithRhfDemo columns={1} />,
};
