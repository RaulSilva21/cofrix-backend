const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const BREVO_API_KEY = process.env.BREVO_API_KEY;
const BREVO_LIST_ID = parseInt(process.env.BREVO_LIST_ID || '5');

app.use(cors({ origin: ['https://cofrix.com.br', 'https://www.cofrix.com.br', 'https://cofrix-landing.vercel.app'] }));
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'Cofrix API' });
});

// Captura de lead
app.post('/api/lead', async (req, res) => {
  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'E-mail inválido' });
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': BREVO_API_KEY
      },
      body: JSON.stringify({
        email,
        listIds: [BREVO_LIST_ID],
        updateEnabled: true,
        attributes: {
          SOURCE: 'landing-page-cofrix',
          INSCRICAO: new Date().toISOString()
        }
      })
    });

    if (response.status === 201 || response.status === 204) {
      return res.status(200).json({ success: true, message: 'Lead salvo com sucesso!' });
    }

    const data = await response.json();
    return res.status(400).json({ error: data.message || 'Erro ao salvar lead' });

  } catch (err) {
    console.error('Erro Brevo:', err);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.listen(PORT, () => {
  console.log(`Cofrix API rodando na porta ${PORT}`);
});
