import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  label?: string
  nome?: string
  status?: 'aprovado' | 'rejeitado'
  periodo?: string
  detalhe?: string
  motivo?: string
  link?: string
}

const RequestDecisionEmail = ({
  label = 'pedido de férias', nome = '', status = 'aprovado', periodo = '', detalhe = '', motivo = '',
  link = 'https://picaponto.nrtechsolucion.pt',
}: Props) => {
  const ok = status === 'aprovado'
  const word = ok ? 'aprovado' : 'rejeitado'
  return (
    <Html lang="pt" dir="ltr">
      <Head />
      <Preview>{`O seu ${label} foi ${word}`}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{`O seu ${label} foi ${word}`}</Heading>
          <Text style={text}>{nome ? `Olá ${nome},` : 'Olá,'}</Text>
          <Text style={text}>O gerente analisou o seu {label}. Resultado: <strong style={{ color: ok ? '#1f8a4c' : '#c0392b' }}>{ok ? 'Aprovado' : 'Rejeitado'}</strong>.</Text>
          {periodo ? <Text style={text}><strong>Data:</strong> {periodo}</Text> : null}
          {detalhe ? <Text style={text}><strong>Detalhe:</strong> {detalhe}</Text> : null}
          {motivo ? <Text style={text}><strong>Nota do gerente:</strong> {motivo}</Text> : null}
          <Button href={link} style={button}>Abrir PicaPonto</Button>
          <Text style={footer}>PicaPonto · Nuno Robinson</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: RequestDecisionEmail,
  subject: (d: Record<string, any>) => `O seu ${d.label || 'pedido'} foi ${d.status === 'rejeitado' ? 'rejeitado' : 'aprovado'}`,
  displayName: 'Decisão de pedido (para o funcionário)',
  previewData: { label: 'pedido de férias', nome: 'Maria Silva', status: 'aprovado', periodo: '10/12/2026 a 14/12/2026' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: '-apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif' }
const container = { padding: '32px 28px', maxWidth: '520px' }
const h1 = { fontSize: '22px', fontWeight: 600, color: '#1d1d1f', margin: '0 0 16px' }
const text = { fontSize: '15px', lineHeight: '24px', color: '#3a3a3c', margin: '0 0 12px' }
const button = { backgroundColor: '#1d1d1f', color: '#ffffff', borderRadius: '10px', padding: '12px 20px', fontSize: '14px', textDecoration: 'none', marginTop: '8px' }
const footer = { fontSize: '12px', color: '#8e8e93', marginTop: '28px' }
