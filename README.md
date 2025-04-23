To create the .gitignore file with the desired content in PowerShell:

@"
# Node.js
node_modules/
npm-debug.log
yarn-error.log

# Environment variables
.env

# Supabase local development
server/supabase/.temp/

# Logs
logs/
*.log

# Build artifacts
dist/
build/
"@ | Out-File -FilePath .gitignore -Encoding utf8

Verify the file:
Get-Content .gitignore

Stage files:
git add README.md client/ server/ .gitignore