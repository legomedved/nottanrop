cd "$(dirname "$0")"; npx esbuild main.js --bundle --minify --format=iife --loader:.webp=dataurl --outfile=ut.js --log-level=warning && python3 -c "
j=open('ut.js').read().replace('</script','<\\\\/script');open('jar.html','w').write(open('side.html').read().replace('/*JS*/',j))" && ls -la jar.html | awk '{print $5}'
