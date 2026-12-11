mkdir -p incident/archive
grep ' 50' ingress.log > incident/errors_5xx.log
cut -d ' ' -f 2 incident/errors_5xx.log | sort | uniq -c | sort -rn > incident/by_service.txt
cat incident/errors_5xx.log | wc -l > incident/total_errors.txt
cp ingress.log incident/archive/ingress.bak
