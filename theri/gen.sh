# Baut scene.js aus T-Rex-Basis (Renderer, Welt, Material, UI, T-Rex = Tarbosaurus) + Therizinosaurus
cd "$(dirname "$0")"; T=../trex/scene.js
{ { sed -n 1,199p $T; cat rex_skin.js; sed -n 208,540p $T; } | sed '1s/.*/\/\/ "Wenn … du einen Therizinosaurus baust" – komplett prozedurale 3D-Szene (Three.js)/'; cat env_part.js theri_part.js world_part.js; sed -n 726,759p $T; cat shots_part.js; sed -n 951,999p $T; } > scene.js
sed -i 's/bokeh.uniforms.aperture.value = 0.00022 \* clamp((11 - fd) \/ 5);/bokeh.uniforms.aperture.value = 0.00022 * clamp((11 - fd) \/ 5) * clamp(fd \/ 6) * BOK;/' scene.js
sed -i 's/shots\[i\](T); scene.updateMatrixWorld(true);/shots[i](T); if (window.DBG) window.DBG(); scene.updateMatrixWorld(true);/' scene.js
sed -i "s/u < 0.12 ? \`blur(\${((1 - u \/ 0.12) \* 7).toFixed(1)}px)\` : 'none'/u < 0.12 ? \`blur(\${((1 - u \/ 0.12) * 7).toFixed(1)}px) \${FILT}\` : FILT/" scene.js
echo 'window.__ = { V, scene, camera, cam, cm, poseTheri, poseDino, theri, rex, TB, tarbo, TREE, mood, stage, tbPts, thPts, VEG, hng: () => hideNearGrass(), LOOK: () => LOOK };' >> scene.js
