# Baut scene.js aus T-Rex-Basis (Renderer, Welt, Material, UI) + Vogel Roch
cd "$(dirname "$0")"; T=../trex/scene.js
{ sed -n 1,540p $T | sed '1s/.*/\/\/ "Wenn … du den Vogel Roch baust" – komplett prozedurale 3D-Szene (Three.js)/'; cat env_head.js models_part.js env_part.js; sed -n 726,759p $T; cat shots_part.js; sed -n 951,999p $T; } > scene.js
sed -i 's/bokeh.uniforms.aperture.value = 0.00022 \* clamp((11 - fd) \/ 5);/bokeh.uniforms.aperture.value = 0.00022 * clamp((11 - fd) \/ 5) * clamp(fd \/ 6) * BOK;/' scene.js
sed -i 's/shots\[i\](T); scene.updateMatrixWorld(true);/shots[i](T); if (window.DBG) window.DBG(); scene.updateMatrixWorld(true);/' scene.js
sed -i "s/u < 0.12 ? \`blur(\${((1 - u \/ 0.12) \* 7).toFixed(1)}px)\` : 'none'/u < 0.12 ? \`blur(\${((1 - u \/ 0.12) * 7).toFixed(1)}px) \${FILT}\` : FILT/" scene.js
echo 'window.__ = { V, scene, camera, cam, cm, poseBird, poseEle, poseChick, poseMoa, roc, ele, eles, chicks, hare, eagle, haast, moa, birdFeet, PK, TOP, EDGE, NT, R0, N0, TH, SEA, NZ, ship, thermM, mood, sunAt2, stage, SGR, thermal };' >> scene.js
