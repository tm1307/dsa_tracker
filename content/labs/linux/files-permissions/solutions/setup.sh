mkdir -p app/config app/scripts
echo READY=1 > app/config/status.txt
mv draft.env app/config/prod.env
mv deploy.sh app/scripts/deploy.sh
chmod 750 app/scripts/deploy.sh
