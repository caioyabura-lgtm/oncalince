# Autenticacao do site

O site deve ser servido por `server.js`. Publicar os arquivos HTML diretamente
em hospedagem estatica, como GitHub Pages puro, nao protege o conteudo.

## Credencial

Configure uma destas variaveis de ambiente no servidor:

- `LAB_ADMIN_PASSWORD`: senha administrativa em texto, disponivel somente no ambiente do servidor.
- `LAB_ADMIN_PASSWORD_SHA256`: hash SHA-256 hexadecimal da senha administrativa.

Se as duas existirem, `LAB_ADMIN_PASSWORD_SHA256` tem prioridade.

## Execucao local

PowerShell:

```powershell
$env:LAB_ADMIN_PASSWORD="troque-esta-senha"
node server.js
```

Ou usando hash:

```powershell
$senha = "troque-esta-senha"
$bytes = [Text.Encoding]::UTF8.GetBytes($senha)
$hash = [BitConverter]::ToString([Security.Cryptography.SHA256]::HashData($bytes)).Replace("-", "").ToLowerInvariant()
$env:LAB_ADMIN_PASSWORD_SHA256=$hash
node server.js
```

O servidor abre em `http://localhost:3000`.
