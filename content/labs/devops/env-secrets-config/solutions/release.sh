mkdir -p release/config release/bin
cp app.js release/bin/app.js
echo v1.4.0 > release/VERSION
sed 's/secret-prod-123/REDACTED/g' .env > release/.env.example
cp .env release/config/secrets.env
chmod 600 release/config/secrets.env
echo status=staged > release/MANIFEST.txt
echo version=v1.4.0 >> release/MANIFEST.txt
