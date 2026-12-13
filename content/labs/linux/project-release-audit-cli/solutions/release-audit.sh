mkdir -p release/audit
grep ERROR app.log > release/audit/errors.txt
grep ERROR app.log | wc -l > release/audit/error_count.txt
cp app.log release/audit/app.log.bak
chmod 600 release/audit/app.log.bak
