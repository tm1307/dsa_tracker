sed 's/DEBUG=true/DEBUG=false/' app.env > app.prod.env
echo '#!/bin/sh' > deploy.sh
chmod 755 deploy.sh
chmod 600 secrets.key
