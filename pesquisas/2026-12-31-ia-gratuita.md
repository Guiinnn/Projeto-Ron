# IA gratuita para o Ron

Data: 2026-12-31. Os limites mudam com frequência: conferir de novo antes de programar a V.0.3.

## Opções

| Opção | Limite gratuito | Dados | Observação |
|---|---|---|---|
| IA no próprio computador (Ollama) | Sem limite de uso | Não saem do computador | Só funciona com o computador ligado; modelo menor |
| Groq | 100 pedidos por dia e 200 mil tokens por dia em `gpt-oss-120b` | Por padrão, não guarda as conversas; pode guardar registros por até 30 dias para investigar falhas ou abuso | Precisa de conta e chave |
| Google Gemini | Varia por modelo; relatos de 20 a 500 pedidos por dia | No plano gratuito, usa as conversas para melhorar produtos, e pessoas podem lê-las | Os termos exigem 18 anos, proíbem app para menores e dizem que não é para uso de consumidor |
| OpenRouter (modelos `:free`) | 50 pedidos por dia; 1.000 depois de comprar créditos (US$ 10, segundo terceiros) | Não conferido | Reúne vários modelos |

## Computador do usuário
Ryzen 5 5500U, 31 GB de memória, sem placa de vídeo dedicada. Deve rodar um modelo pequeno (cerca de 4B). Velocidade não testada; a estimativa é de poucos a cerca de 10 tokens por segundo.

## Conclusão (recomendação, o usuário ainda não escolheu)
Começar com o Groq e manter a IA local como alternativa. Fazer a parte da IA trocável, porque plano gratuito pode mudar ou acabar.

## Descartadas
- Rodar a IA dentro do ESP32: a placa não tem memória para um modelo que converse.
- Gemini gratuito como primeira opção: pelo uso das conversas e pelos termos.

## Não confirmado
- A página do Groq mostra a tabela sem deixar claro se é a do plano gratuito. Fontes de terceiros de dezembro de 2026 também citam 100 por dia; outras, mais antigas, 1.000.

## Fontes
- https://console.groq.com/docs/rate-limits
- https://console.groq.com/docs/your-data
- https://truto.one/tools/api-rate-limits/groq/
- https://ai.google.dev/gemini-api/docs/pricing
- https://ai.google.dev/gemini-api/terms
- https://discuss.ai.google.dev/t/free-tier-daily-quota-not-reset-at-midnight-pacific-on-2-nov-2026-429-limit-500-after-one-request-gemini-3-5-flash-lite/197849
- https://openrouter.ai/docs/faq
- https://www.secondtalent.com/resources/run-small-language-model-on-laptop-without-gpu/
