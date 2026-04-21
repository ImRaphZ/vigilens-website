// Initialize scene, camera, and renderer
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            const renderer = new THREE.WebGLRenderer({ antialias: true });
			renderer.domElement.id = 'world';
            renderer.setSize(window.innerWidth, window.innerHeight);
            document.getElementById('render-div').appendChild(renderer.domElement);

			const threeJSCanvas = renderer.domElement;
            // renderer.shadowMap.enabled = false; // Disable shadows

            scene.background = new THREE.Color(0xffffff); // White background for full brightness
            // scene.environment = null; // Disable environment lighting

			// const textureLoader = new THREE.TextureLoader();
			// const texture = textureLoader.load('skybox.jpg');
			// texture.mapping = THREE.EquirectangularReflectionMapping;
			// texture.anisotropy = 16;

			// const skyboxGeometry = new THREE.BoxGeometry(1000, 1000, 1000);
			// const skyboxMaterial = new THREE.MeshBasicMaterial({
			// 	map:  texture,
			// 	side: THREE.BackSide
			// });
			// const skybox = new THREE.Mesh(skyboxGeometry, skyboxMaterial);
			// scene.add(skybox);

			const skyboxGeometry = new THREE.SphereGeometry(500, 256, 256);
			const skyboxMaterial = new THREE.MeshBasicMaterial({
				// map: texture,
				color: 0x151515,
				side: THREE.BackSide
			});
			const skybox = new THREE.Mesh(skyboxGeometry, skyboxMaterial);
			scene.add(skybox);


			/* SKYBOX */

			// const texturePath = "/skybox5/sky_17_cubemap_2k/";
			// const textureLoader = new THREE.CubeTextureLoader();
			// textureLoader.setPath('https://threejs.org/examples/textures/cube/SwedishRoyalCastle/');
			// const textureCube = textureLoader.load([
			// 	'./skybox5/sky_17_cubemap_2k/px.jpg', './skybox5/sky_17_cubemap_2k/nx.jpg',
			// 	'./skybox5/sky_17_cubemap_2k/py.jpg', './skybox5/sky_17_cubemap_2k/ny.jpg',
			// 	'./skybox5/sky_17_cubemap_2k/pz.jpg', './skybox5/sky_17_cubemap_2k/nz.jpg'
			// ]);

			// // Skybox cube
			// const skyboxGeometry = new THREE.BoxGeometry(1000, 1000, 1000);
			// const skyboxMaterial = new THREE.MeshBasicMaterial({
			// 	envMap: textureCube,
			// 	side: THREE.BackSide
			// });
			// const skybox = new THREE.Mesh(skyboxGeometry, skyboxMaterial);
			// scene.add(skybox);

			// // Add a cube for reference
			// const cubeGeometry = new THREE.BoxGeometry();
			// const cubeMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
			// const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
			// cube.position.z = -500;
			// scene.add(cube);


            // Add high-intensity ambient light
            const ambientLight = new THREE.AmbientLight(0xffffff, 1.7); // Full brightness
            scene.add(ambientLight);

			const light = new THREE.DirectionalLight(0xffffff, 1);
			light.position.set(0, 0, -10);
			light.lookAt(0, 10, 0);
			scene.add(light);


			const light2 = new THREE.DirectionalLight(0xffffff, 2);
			light2.position.set(-10, -1.35, -0.8);
			light2.lookAt(0, -1.35, -0.8);
			scene.add(light2);

            camera.position.x = 3;
            camera.position.z = 3;
            camera.position.y = 1;
			var camX = 1.2;
            camera.lookAt(camX,0,0);

            // Load a model
            const loader = new THREE.GLTFLoader();
			let model1;
			let model2;

			let model1x = -5;
			let model2x = -7.3;

			window.scrollY = 0;
			async function loadModels() {
				try {
					const [model1Temp, model2Temp] = await Promise.all([
						loader.loadAsync("eye.glb"),
						loader.loadAsync("lens.glb"),
					]);

					// Position the models (optional)
					model1Temp.scene.scale.set(1.2, 1.2, 1.2);
					model1Temp.scene.position.set(model1x, 0, 0);
					model2Temp.scene.position.set(model2x, -1.35, -0.8);

					model2Temp.scene.rotation.set(0, 0, 0);

                    model2Temp.scene.traverse((child) => {
                        
                        if (child.isMesh) {
                            console.log(child.mesh);
                            child.castShadow = false;
                            child.receiveShadow = false;
                        }
                    });

					model1 = model1Temp.scene;
					model2 = model2Temp.scene;

					// Add models to the scene
					scene.add(model1);
					scene.add(model2);

					console.log("Both models loaded!");
				} catch (error) {
					console.error("Error loading models:", error);
				}
			}

			loadModels();
			var scroll = window.scrollY;
			let wheelTimeout;
			let pageScroll = false;

			threeJSCanvas.addEventListener("wheel", (e) => {
				
				// drawCanvas();

				let currentScroll = getCurrentScroll();
				
				if (!pageScroll && currentScroll === 0) {
					scroll = Math.min(200, e.deltaY * 0.001); // Adjust sensitivity
					e.preventDefault();
				} else {
					e.stopPropagation();
				}

				clearTimeout(wheelTimeout);
				
				wheelTimeout = setTimeout(() => {
					scroll = 0;
				}, 20);
			}, { passive: pageScroll });

			// Animation loop
			function animate() {
				if (model2 && model2.position.x + scroll > model2x && model2.position.x + scroll < 0) {
					model2.position.x += scroll;
					model2.scale.x += scroll * 0.03;
					model2.scale.y += scroll * 0.03;
					model2.scale.z += scroll * 0.03
					
					// camera.position.x -= scroll;
					// if (camera.position.y > 0.3)
					// 	camera.position.y -= scroll;

					// if (camera.position.z > 0)
						camera.position.z -= scroll;

					camera.lookAt(1.2, 0, 0);
					// model2.scale += [scroll * 30, scroll * 3, scroll * 3];
				}

				let currentScroll = getCurrentScroll();

				if (model2 && model2.position.x + scroll >= 0 && !pageScroll && window.scrollY < 5) {
					pageScroll = true;
				} else if (pageScroll && currentScroll == 0) {
					pageScroll = false;
				}
				
				requestAnimationFrame(animate);
				renderer.render(scene, camera);
			}
			
			animate();

			function getCurrentScroll () {
				if (window.pageYOffset != undefined) {
					return pageYOffset;
				} else {
					let doc = document,
					ele = doc.documentElement,
					b = doc.body;
					return ele.scrollTop || b.scrollTop || 0;
				}
			}