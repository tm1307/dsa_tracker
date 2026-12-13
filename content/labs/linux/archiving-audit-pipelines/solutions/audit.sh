cut -d ' ' -f 3 access.log | sort | uniq > statuses.txt
grep ' 50' access.log > server_errors.txt
mkdir -p archive
cp access.log archive/access.bak
chmod 600 archive/access.bak
