grep ERROR auth.log | wc -l > error_count.txt
grep ERROR auth.log | awk '{print $2}' | sort | uniq > failing_users.txt
grep ERROR auth.log | sed 's/ERROR/ALERT/g' > summary.log
cat failing_users.txt
