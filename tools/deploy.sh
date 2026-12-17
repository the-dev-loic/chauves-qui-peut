set -e
P=/mnt/project-files/chauves-qui-peut; R=~/chauves-qui-peut; MSG="$1"
python3 ~/cqp/tools/build.py; node --check /tmp/check.js
cp ~/cqp/public/index.html $P/public/index.html; cp ~/cqp/src/{head.html,game1.js,game2.js,game3.js,game4.js,game5.js} $P/src/
mkdir -p $P/web-tools; cp ~/cqp/tools/{build.py,sw.js,manifest.webmanifest,icons.js,deploy.sh} $P/web-tools/
sed 's|<script src="vendor/three.min.js"></script>|<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js"></script>|' ~/cqp/public/index.html > $P/apercu/index.html
rm -rf /tmp/zz; mkdir /tmp/zz; cd /tmp/zz; unzip -q $P/chauves-qui-peut.zip; cp ~/cqp/public/index.html chauves-qui-peut/public/index.html; rm $P/chauves-qui-peut.zip; zip -qr $P/chauves-qui-peut.zip chauves-qui-peut
cp -r ~/cqp/site/. $R/; cp ~/cqp/src/{head.html,game1.js,game2.js,game3.js,game4.js,game5.js} $R/src/; cp ~/cqp/tools/{build.py,sw.js,manifest.webmanifest,icons.js,deploy.sh} $R/tools/
cd $R; git add -A; git -c user.name=the-dev-loic -c user.email=188593155+the-dev-loic@users.noreply.github.com commit -qm "$MSG

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017ZFE2MRjQFYWqghmBwiWph"; git push -q 2>&1 | tail -2; echo deployed
