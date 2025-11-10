# 🔧 Guia de Troubleshooting - Sora Video Generator

Este guia ajuda a resolver os problemas mais comuns ao usar o Sora Video Generator.

## 📋 Índice

1. [Problemas de Download](#problemas-de-download)
2. [Erros de Geração](#erros-de-geração)
3. [Problemas de Configuração](#problemas-de-configuração)
4. [Erros da API](#erros-da-api)
5. [Problemas de Performance](#problemas-de-performance)

---

## 🔽 Problemas de Download

### Erro: "Video URL not available"

**Sintoma:**
```
⚠️  Video URL not available in response.
❌ Error: Video URL not available
```

**Causa:**
A API Sora retorna o vídeo com status `completed` mas sem o campo `url`. Isso é comportamento normal da API.

**Solução Automática (v2.1.0+):**
O sistema agora baixa automaticamente usando o endpoint `/content`. Se você vê este erro:

1. **No modo interativo**: O vídeo deve baixar automaticamente após a mensagem
2. **Se falhar**: Use o comando `retrieve` com o ID mostrado na mensagem

```bash
bun run retrieve video_69114a3d14188198a70fab445acac6b5
```

**Solução Manual:**
```bash
# 1. Copie o video ID da mensagem de erro
# 2. Execute:
bun run retrieve <VIDEO_ID>

# 3. Se ainda não funcionar, aguarde e tente com --wait:
bun run retrieve <VIDEO_ID> --wait
```

**Verificação:**
```bash
# Verifique o status do vídeo:
bun run status <VIDEO_ID> --verbose

# Procure por:
# - "status": "completed" ✅
# - "progress": 100 ✅
# - "url": null ou ausente ⚠️
```

---

### Vídeo não aparece na pasta `videos/`

**Verificações:**

1. **Confirme que o comando terminou com sucesso:**
```bash
✅ Video downloaded successfully!
📁 Saved to: /path/to/videos/sora_xxx.mp4
```

2. **Verifique a pasta:**
```bash
ls -lh videos/
```

3. **Verifique permissões:**
```bash
# A pasta deve existir e ter permissões de escrita
mkdir -p videos
chmod 755 videos
```

4. **Verifique o caminho completo:**
O caminho completo é mostrado na mensagem de sucesso. Copie e cole:
```bash
open /caminho/completo/mostrado/na/mensagem
```

---

## ⚠️ Erros de Geração

### Erro: "video_generation_failed"

**Sintoma:**
```
❌ Error: video_generation_failed: Video generation failed due to an internal error.
```

**Causas Comuns:**
1. Erro interno temporário da API OpenAI
2. Prompt muito complexo ou ambíguo
3. Duração muito longa (12 segundos)
4. Sobrecarga nos servidores

**Soluções:**

#### 1. Tente Novamente (Mais Simples)
```bash
# Muitas vezes funciona na segunda tentativa
bun run i
# Selecione o mesmo preset ou prompt
```

#### 2. Reduza a Duração
```bash
# Em vez de 12 segundos, use 8 ou 4:
✅ 4 segundos: ~85-90% de sucesso
✅ 8 segundos: ~70-80% de sucesso
⚠️ 12 segundos: ~50-60% de sucesso
```

#### 3. Simplifique o Prompt

**Exemplo - Prompt Complexo (maior chance de falha):**
```
Epic cinematic drone shot flying through ancient mystical forest with magical 
glowing particles, volumetric fog, god rays piercing through dense canopy, 
fantasy creatures hiding in shadows, 8K quality, photorealistic rendering
```

**Exemplo - Prompt Simplificado (maior chance de sucesso):**
```
Drone shot flying over forest at sunrise, cinematic lighting, fog
```

#### 4. Use Modelo Standard em Vez de Pro

```bash
# sora-2 tem maior taxa de sucesso que sora-2-pro
# Tente primeiro com sora-2, depois upgrade para pro se necessário
```

#### 5. Evite Horários de Pico

- **Horários de maior falha**: 9h-17h (horário comercial US)
- **Horários de menor falha**: Madrugada, fins de semana

---

### Erro: "moderation_blocked"

**Sintoma:**
```
❌ Error: moderation_blocked: Your request was blocked by our moderation system.
```

**Causa:**
O sistema de moderação detectou conteúdo que pode violar as políticas.

**Soluções:**

1. **Remova termos sensíveis:**
```
❌ "warriors fighting, intense battle, violence"
✅ "characters in heroic poses, dramatic lighting"
```

2. **Evite referências a marcas/franquias:**
```
❌ "Dragon Ball Z style, Goku vs Vegeta"
✅ "Anime style, two heroes with energy auras"
```

3. **Use linguagem neutra:**
```
❌ "confrontation, attack, destruction"
✅ "dynamic action, energy effects, dramatic scene"
```

---

## ⚙️ Problemas de Configuração

### Erro: "API key is required"

**Sintoma:**
```
❌ Configuration errors:
   API key is required. Set OPENAI_API_KEY or provide in config file.
```

**Soluções:**

1. **Verifique o arquivo `.env`:**
```bash
cat .env
# Deve conter:
OPENAI_API_KEY=sk-proj-...
```

2. **Se não existe, crie:**
```bash
cp .env.example .env
nano .env
# Adicione sua chave
```

3. **Verifique a variável de ambiente:**
```bash
echo $OPENAI_API_KEY
# Deve mostrar sua chave
```

4. **Exporte manualmente (temporário):**
```bash
export OPENAI_API_KEY="sk-proj-sua-chave-aqui"
bun run i
```

---

### Erro: "Invalid type for 'seconds'"

**Sintoma:**
```
400 Invalid type for 'seconds': expected one of '4', '8', or '12'
```

**Causa:**
A API Sora só aceita 4, 8 ou 12 segundos.

**Solução:**
```bash
# ❌ Inválido:
bun dev generate "prompt" --seconds 10
bun dev generate "prompt" --seconds 30

# ✅ Válido:
bun dev generate "prompt" --seconds 4
bun dev generate "prompt" --seconds 8
bun dev generate "prompt" --seconds 12
```

---

### Erro: "Invalid value for resolution"

**Sintoma:**
```
400 Invalid value: '1920x1080'. Supported values are: '720x1280', '1280x720', '1024x1792', and '1792x1024'
```

**Causa:**
A API Sora só aceita 4 resoluções específicas.

**Solução:**
```bash
# ❌ Inválido:
--resolution 1920x1080
--resolution 1080p
--resolution 4K

# ✅ Válido:
--resolution 720x1280   # Portrait (9:16)
--resolution 1280x720   # Landscape (16:9)
--resolution 1024x1792  # Tall portrait
--resolution 1792x1024  # Wide landscape
```

---

## 🌐 Erros da API

### Erro: "Videos API not available"

**Sintoma:**
```
undefined is not an object (evaluating 'this.openai.videos.create')
```

**Causas:**
1. SDK do OpenAI desatualizado
2. Acesso à API Sora não habilitado

**Soluções:**

1. **Atualize o SDK:**
```bash
bun install openai@latest
```

2. **Verifique a versão:**
```bash
bun pm ls | grep openai
# Deve ser 6.7.0 ou superior
```

3. **Verifique acesso à API:**
- Você precisa de assinatura ChatGPT Pro OU
- Acesso de desenvolvedor à API Sora
- Verifique em: https://platform.openai.com/account/api-keys

---

### Erro: "Rate limit exceeded"

**Sintoma:**
```
429 Rate limit exceeded
```

**Causa:**
Você atingiu o limite de requisições da API.

**Soluções:**

1. **Aguarde alguns minutos**
2. **Verifique seus limites:**
   - Acesse: https://platform.openai.com/account/limits
3. **Reduza frequência de requisições**
4. **Considere upgrade do plano**

---

## 🚀 Problemas de Performance

### Geração muito lenta

**Tempos normais:**
- 4 segundos: ~60-90s
- 8 segundos: ~90-150s
- 12 segundos: ~120-200s

**Se estiver mais lento:**

1. **Verifique status da API:**
   - https://status.openai.com/

2. **Tente em outro horário:**
   - Horários de pico são mais lentos

3. **Use modelo standard:**
   - `sora-2` é mais rápido que `sora-2-pro`

---

## 🔍 Debug Avançado

### Ativar modo verbose

```bash
# Veja detalhes completos da API:
bun run status <VIDEO_ID> --verbose
```

### Verificar logs completos

```bash
# Execute com output detalhado:
bun dev generate "prompt" --verbose
```

### Testar conectividade da API

```bash
# Teste básico:
curl -H "Authorization: Bearer $OPENAI_API_KEY" \
  https://api.openai.com/v1/models
```

---

## 📞 Ainda Precisa de Ajuda?

1. **Verifique os logs completos** com `--verbose`
2. **Consulte o CHANGELOG.md** para mudanças recentes
3. **Abra uma issue no GitHub**: https://github.com/OxFrancesco/sora-video-generator/issues
4. **Inclua na issue:**
   - Comando executado
   - Mensagem de erro completa
   - Output do `--verbose` (sem expor sua API key!)
   - Versão do Bun: `bun --version`
   - Sistema operacional

---

## ✅ Checklist de Diagnóstico

Antes de reportar um problema, verifique:

- [ ] API key está configurada corretamente
- [ ] SDK OpenAI está atualizado (6.7.0+)
- [ ] Você tem acesso à API Sora (ChatGPT Pro ou developer access)
- [ ] Parâmetros estão dentro dos limites da API (4/8/12s, resoluções válidas)
- [ ] Tentou novamente (erros intermitentes são comuns)
- [ ] Verificou status da API OpenAI
- [ ] Testou com prompt mais simples
- [ ] Verificou a pasta `videos/` existe e tem permissões

---

**Última atualização:** 10 de Novembro de 2025  
**Versão:** 2.1.0

