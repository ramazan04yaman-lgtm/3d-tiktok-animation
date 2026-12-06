# Baut scene.js aus T-Rex-Basis (Renderer, Welt, Material, UI) + Rehgarten
cd "$(dirname "$0")"; T=../trex/scene.js
{ sed -n 1,540p $T | sed '1s/.*/\/\/ "Wenn … du einen rehsicheren Garten baust" – komplett prozedurale 3D-Szene (Three.js)/'; cat reh_part.js; sed -n 726,759p $T; cat shots_part.js; sed -n 951,999p $T; } > scene.js
sed -i 's/bokeh.uniforms.aperture.value = 0.00022 \* clamp((11 - fd) \/ 5);/bokeh.uniforms.aperture.value = 0.00022 * clamp((11 - fd) \/ 5) * clamp(fd \/ 6);/' scene.js
sed -i 's/shots\[i\](T); scene.updateMatrixWorld(true);/shots[i](T); if (window.DBG) window.DBG(); scene.updateMatrixWorld(true);/' scene.js
echo 'window.__ = { deerHead, camera, LOOK, doe, doe2, buck, fawn, G, V, scene, poseDeer, cam };' >> scene.js
