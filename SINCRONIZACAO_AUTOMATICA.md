# Sincronização automática com GitHub

O projeto é observado localmente no Windows. Quando há uma alteração e a pasta fica sem novos eventos por 6 segundos, a tarefa cria um commit e envia a branch atual para `origin`. O monitor verifica subpastas, agrupa os eventos de um salvamento e não observa a pasta `.git`.

## Requisitos

- O repositório precisa estar autenticado no GitHub por meio do Git Credential Manager.
- O computador precisa estar ligado, com o usuário conectado e com acesso à rede.
- O remoto `origin` deve continuar sendo o repositório privado `https://github.com/Machadolh/Casamento.git`.
- A sincronização observa somente esta pasta de projeto.

Salvar um ficheiro não cria um commit no editor; o processo em segundo plano faz isso após o intervalo de silêncio. Quando o computador está desligado, sem rede ou desconectado do GitHub, o envio fica pendente até a próxima execução bem-sucedida.

## Verificar estado

No PowerShell:

```powershell
Get-ScheduledTask -TaskName 'Casamento-AutoPush' | Select-Object TaskName, State
Get-Content '.git\auto-sync.log' -Tail 30
git status --short
git log -5 --oneline
```

O log local fica dentro de `.git` e não é enviado ao GitHub.

## Pausar, retomar ou remover

```powershell
Stop-ScheduledTask -TaskName 'Casamento-AutoPush'
Start-ScheduledTask -TaskName 'Casamento-AutoPush'
Unregister-ScheduledTask -TaskName 'Casamento-AutoPush' -Confirm:$false
```

Para encerrar também um monitor já iniciado manualmente, pare o processo `powershell.exe` cuja linha de comando aponta para `scripts\sincronizacao-automatica.ps1`. Não encerre processos PowerShell sem confirmar a linha de comando.

## Implementação

O monitor está em [`scripts/sincronizacao-automatica.ps1`](scripts/sincronizacao-automatica.ps1). Uma tarefa agendada no logon do usuário o inicia de forma oculta. O script utiliza `git add -A`, cria um commit com a autoria configurada no Git e tenta enviar para `origin`. O `.gitignore` evita adicionar ficheiros locais comuns de segredos e credenciais.

O envio automático facilita cópias de segurança, mas não substitui revisão do diff nem cópias externas dos dados. O repositório contém materiais pessoais do casamento e deve permanecer privado.

## Teste inicial

Esta edição do documento após a ativação do monitor é o teste de ponta a ponta: deve gerar um commit automático e aparecer em `origin/main` depois do período de silêncio configurado.
