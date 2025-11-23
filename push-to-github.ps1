# PowerShell script to push Vyapaar Mitra to GitHub
# Replace YOUR_USERNAME with your actual GitHub username

Write-Host "Enter your GitHub username:" -ForegroundColor Yellow
$username = Read-Host

if ($username) {
    Write-Host "`nAdding remote origin..." -ForegroundColor Green
    git remote add origin "https://github.com/$username/vyapaar-mitra.git"
    
    Write-Host "Renaming branch to main..." -ForegroundColor Green
    git branch -M main
    
    Write-Host "Pushing to GitHub..." -ForegroundColor Green
    git push -u origin main
    
    Write-Host "`nDone! Your code is now on GitHub!" -ForegroundColor Green
    Write-Host "Visit: https://github.com/$username/vyapaar-mitra" -ForegroundColor Cyan
} else {
    Write-Host "Username not provided. Exiting." -ForegroundColor Red
}


