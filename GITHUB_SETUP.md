# GitHub Setup Instructions

## Step 1: Create a GitHub Repository

1. Go to https://github.com/new
2. Repository name: `vyapaar-mitra` (or any name you prefer)
3. Description: "A MARG-type accounting & billing web application"
4. Choose **Public** or **Private**
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click **Create repository**

## Step 2: Push Your Code

After creating the repository, GitHub will show you commands. Use these:

```bash
git remote add origin https://github.com/YOUR_USERNAME/vyapaar-mitra.git
git branch -M main
git push -u origin main
```

**OR** if you prefer SSH:

```bash
git remote add origin git@github.com:YOUR_USERNAME/vyapaar-mitra.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## Quick Commands (Copy & Paste)

After creating the repo on GitHub, run these commands in your terminal:

```bash
# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/vyapaar-mitra.git

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

## If You Already Have a GitHub Repo URL

If you've already created the repository, just run:

```bash
git remote add origin YOUR_REPO_URL
git branch -M main
git push -u origin main
```


