# Runs a range of tests one after another and writes a line for each: bash run.sh 27 50 > /tmp/a.log
# Goes by the exit code too, since a test that crashes halfway never prints FAIL. Two of these at once is as fast as it gets here.
# classic.mjs picks CLASSIC on every device the tests open, since a new device starts in YOUTOPIA.
cd "$(dirname "$0")/../.."
for n in $(seq $1 $2); do f=tests/test$n.mjs; [ -f $f ] || continue; r=$(timeout 240 node --import ./tests/classic.mjs $f 2>&1); c=$?
  echo "$n exit=$c pass=$(echo "$r" | grep -c '^PASS') fail=$(echo "$r" | grep -c '^FAIL')"; [ $c = 0 ] || echo "$r" | grep '^FAIL\|Error' | head -8 | cut -c1-260; done; echo DONE
