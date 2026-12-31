# Year end archive

Deploy this folder as a Vercel project with the Other framework preset

Connect a Neon Postgres database in the Vercel Marketplace and make sure the project has a DATABASE_URL environment variable
Redeploy after connecting it

Each person fills in the quiz and notebook on their own device then uses web arsivine gonder on the home page
The button asks for confirmation because the submitted answers will be public
The archive displays submitted entries after 1 January 2027 at 00:00 Turkey time
The site checks for new entries every 30 seconds

Answers are only saved online after pressing the submit button
Submitting again creates another entry
Local drafts do not automatically upload

Without the database connection online submissions will fail
