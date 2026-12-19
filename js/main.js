$(function () {
	var clickCount = 0;
	var clickTimer = null;

	var episodios =  JSON.parse(localStorage.getItem("_playpod_episodios"));
	var comprobarOidos = [];
	if (episodios == null){
		episodios = [ 
			/*
			{
				url: "https://api.rtve.es/api/programas/46690/audios.rss",
				name: "Fallo de sistema"
			},
			{
				url: "https://rigorycriterio.es/feeds/audio.rss.xml",
				name: "A.C.H.U.S."
			},
			*/
			{
				url: "https://rigorycriterio.es/feeds/audio_teleindiscretos.rss.xml",
				name: "Teleindiscretos"
			},
			{
				url: "https://msdos.club/podfeed/feed.xml",
				name: "MS Dos club"
			},
			{
				url: "https://www.ivoox.com/feed_fg_f141937_filtro_1.xml",
				name: "El Mundo del Spectrum"
			},
			{
				url: "https://fitnessrevolucionario.com/feed/podcast",
				name: "Radio Fitness"
			},
			{
				url: "https://www.ivoox.com/feed_fg_f1302670_filtro_1.xml",
				name: "Construye tu Físico"
			},
			{
				url: "https://www.danielprimo.io/podcast/feed.xml",
				name: "Web Reactiva"
			}			
		];
	}
	var paginacion = 0;

	var isLoading = 0;

    function deleteEpisodio(id) {
	    customConfirm("¿Estás seguro de eliminar el episodio?")
	        .then(function(ok) {
	            if (ok) {
			    	episodios.splice(id, 1);
					localStorage.setItem("_playpod_episodios", JSON.stringify(episodios));
					actualizarProgramas();
					paginacion = 1;
			    	cargarEpisodios();
					$('#config').scrollTop(0);
	            }
	        });
    }

    function editEpisodio(id) {
    	var nombre = $('input[name="nombre"][data-id="' + id + '"]').val();
    	var url = $('input[name="url"][data-id="' + id + '"]').val();
    	if (nombre == "" || url == "") {
			customAlert("Introduce nombre y rss");
        } else {
			episodios[id].url = url;
			episodios[id].name = nombre;
			localStorage.setItem("_playpod_episodios", JSON.stringify(episodios));
			actualizarProgramas();
			paginacion = 1;
	    	cargarEpisodios();
			$('#config').scrollTop(0);
    	}
    }

	function actualizarProgramas() {
		$("#programasConfig").text("");
		for (var i = 0; i < episodios.length; i++) {
			$("#programasConfig").append(" <div><input data-id='" + i + "' name='nombre' type='text' class='smooth inputConfig' value='" 
				+ episodios[i].name + "'></div><br>" 
				+ "<div><input data-id='" + i + "' name='url' type='text' class='smooth inputConfig' value='"  
				+ episodios[i].url + "'></div><br>" 
	            + "<div class='text-right'>" 
	            + "<button data-id='" + i + "' class='btn btn-sm smooth editE'>" 
	            + "<img src='./img/edit.png' alt='Editar' width='30'></button>"
	            + "<button data-id='" + i + "' class='btn btn-sm smooth deleteE'>" 
	            + "<img src='./img/delete.png' alt='Editar' width='30'></button></div><br>");
		}

		$(".deleteE").on("click", function () {
	        deleteEpisodio($(this).data("id"));
	    });

		$(".editE").on("click", function () {
	        editEpisodio($(this).data("id"));
	    });
		$("#listado").text("");
	}

    function play(cadena, titleAudio, min, guid) {
		$("#play").removeClass("play");
        $("#audio").attr("src", cadena);
        $("#audio").attr("autoplay", "");
		$("#audio")[0].currentTime = min;
		$("#audio")[0].title = titleAudio;
        $("#titulo").remove();
        $("#audioDiv").append("<span id='titulo'>" + titleAudio + "</span>");
        localStorage.setItem("_playpod_mp3", cadena);
    	$("#playLast")[0].dataset.mp3 = localStorage.getItem("_playpod_mp3");
        localStorage.setItem("_playpod_title", titleAudio);
    	$("#playLast")[0].dataset.podcast = localStorage.getItem("_playpod_title");
    	$("#lastPodcast").html(localStorage.getItem("_playpod_title"));
    	localStorage.setItem("_playpod_time", min);    	
    	$("#lastTime").html(parseInt(parseInt($("#audio")[0].currentTime)/60));
		$("#playLast")[0].dataset.min = localStorage.getItem("_playpod_time");


		$("#audio")[0].addEventListener("error", function () {
		  alert("Error audio: " + (audio.error ? audio.error.code : "0"));
		});

    	window.scrollTo(0, 0);
    }
    
	function myTimer() {
		if ($("#audio")[0].duration > 0) {
			localStorage.setItem("_playpod_time", parseInt($("#audio")[0].currentTime));
    		$("#lastTime").html(parseInt(localStorage.getItem("_playpod_time")/60));
    		$("#playLast")[0].dataset.min = localStorage.getItem("_playpod_time");
		}
  	}

	function actualizarAvisoConexion() {
	  const aviso = document.getElementById('offline-warning');
	  if (navigator.onLine) {
	    aviso.style.display = 'none';
		$("#container").removeClass("hide");
	  } else {
	    aviso.style.display = 'block';
	    $("#container").addClass("hide");
	  }
	}

	function dibujarEpisodios(dataEpisodios) {
		if (paginacion <= 1) {
			comprobarOidos = [];
		}
		$("#spinnerDiv").addClass("hide");
		/*
		duration: "52:29"
		name:"Radio Fitness"
		title:"Ayudar Mejor y Peligros de la Empatía, con Pablo Melchor"
		url:"https://traffic.libsyn.com/fitnessrevolucionario/Episodio457.mp3"
		*/
		if (dataEpisodios.length > 0) {  
			if (paginacion <= 1) {
				localStorage.setItem("_playpod_data", JSON.stringify(dataEpisodios));
			}

			for (var i = 0; i < dataEpisodios.length; i++) {

	            var nombrePista = dataEpisodios[i].title + " <i class='title btn btn-sm btn-a'>" + dataEpisodios[i].name + "</i> ";
	            nombrePista = nombrePista.replace(/'/g, "&#39;").replace(/"/g, "&quot;");
	            var nombrePistaMostrar = dataEpisodios[i].title + "<div class='row'> <div class='title btn btn-sm btn-a'> " + dataEpisodios[i].name + " </div> " + dataEpisodios[i].duration + "</div>";
	            var escuchado = "";
	            if (dataEpisodios[i].guid != "") {
	            	comprobarOidos.push(dataEpisodios[i].guid);
	            }
				$("#listado").append("<div style='display: inline-flex;margin-bottom:5px'><button class='ocultar visible' data-pista='" + i + "' style='cursor: pointer; border-radius: 4px; margin: 2px 0; max-height: 25px;'>&#9660;</button><button class='btn btn-sm smooth pista' data-pista='" + i 
					+ "' data-nombre='" + nombrePista + "' data-url='" + dataEpisodios[i].url 
					+ "' data-guid='" + dataEpisodios[i].guid  +"'> "
					+ nombrePistaMostrar + "</div><br/>");
			}
			
			$(".pista").on("click", function (x) {
				$(x.target).removeClass('oir');
				var url = x.target.dataset.url;
				var nombre = x.target.dataset.nombre;
				var guid = x.target.dataset.guid;
				if (x.target.dataset.url == null) {
					url  = $(x.target).parent()[0].dataset.url;
					nombre  = $(x.target).parent()[0].dataset.nombre;
					guid  = $(x.target).parent()[0].dataset.guid;
				} 
				play(url, nombre, 0, guid);
			});

			$(".ocultar").on("click", function (x) {
				var pistaId = x.target.dataset.pista;
				var pista = $('button.pista[data-pista="' + pistaId + '"]');

				var vaAOcultar = $(x.target).hasClass("visible");

				$(x.target).toggleClass("visible", !vaAOcultar).toggleClass("oculto", vaAOcultar);
				$(x.target).html(vaAOcultar ? "&#9654;" : "&#9660;"); // ▶ contraído / ▼ desplegado
				pista.toggle(!vaAOcultar);
			});

			paginacion++;
		}
	}

	function cargarEpisodios() {
        $("#spinnerDiv").removeClass("hide");
		var datosGuardados = JSON.parse(localStorage.getItem("_playpod_data"));
		if (paginacion == 0 && datosGuardados != null) {
			dibujarEpisodios(datosGuardados);
		} else {
			$.ajax({
				type: 'POST',
				url: "https://salvacam.x10.mx/playPod/mix.php",
				//url: "servidor/mix.php",
			  	data: { 
				    pag: (paginacion - 1), 
				    prog: JSON.stringify(episodios)
				},
				dataType: 'json',
				success: function(data) {
					if (paginacion == 1) {
						$("#listado").text("");
    					window.scrollTo(0, 0);
					}
					dibujarEpisodios(data);
				},
				error: function(xhr, type) {
	        		$("#spinnerDiv").addClass("hide");
					$("#listado").append("<h5>No hay audios</h5>");
				}
			});
		}
	}

	function cargarMas() {
		const details = document.getElementById('episodioList');
		if (details.open && !$('#config').hasClass('show') ) {
		    cargarEpisodios();
		}
	}

	function customAlert(message) {
	    return new Promise(function(resolve) {
	        $('#modalMessage').text(message);
	        $('#modalCancel').hide();
	        $('#modalOk').show();
	        $('#customModal').show();

	        $('#modalOk').off('click').on('click', function() {
	            $('#customModal').hide();
	            resolve();
	        });
	    });
	}

	function customConfirm(message) {
	    return new Promise(function(resolve) {
	        $('#modalMessage').text(message);
	        $('#modalCancel').show();
	        $('#modalOk').show();
	        $('#customModal').show();

	        $('#modalOk').off('click').on('click', function() {
	            $('#customModal').hide();
	            resolve(true);
	        });

	        $('#modalCancel').off('click').on('click', function() {
	            $('#customModal').hide();
	            resolve(false);
	        });
	    });
	}

	$(window).on('scroll', function() {
	  const scrollTop = $(window).scrollTop();
	  const windowHeight = $(window).height();
	  const documentHeight = $(document).height();

	  if (scrollTop + windowHeight >= documentHeight - 50) {
	    if (isLoading == 0) {
	      isLoading = 1;
	      cargarMas();
	      setTimeout(() => isLoading = 0, 500);
	    }
	  }
	});

	const audioPlayer = document.getElementById('audio');
	const progressBar = document.getElementById('progress-bar');
	const timeDisplay = document.getElementById('time-display');
	const timeDisplayCurrent = document.getElementById('time-display-current');

	audioPlayer.addEventListener('timeupdate', () => {
	    const currentTime = audioPlayer.currentTime;
	    const duration = audioPlayer.duration;

	    // Actualizar la barra de progreso (valor entre 0 y 100)
	    if (!isNaN(duration)) {
	        const progress = (currentTime / duration) * 100;
	        progressBar.value = progress;
	    	timeDisplayCurrent.textContent = `${formatTime(currentTime)}`;
	    }
	});

	// Permitir al usuario buscar en el audio haciendo clic en la barra de progreso
	progressBar.addEventListener('input', () => {
	    const duration = audioPlayer.duration;
	    if (!isNaN(duration)) {
	        const newTime = (progressBar.value / 100) * duration;
	        audioPlayer.currentTime = newTime;
	    }
	});

	// Función de utilidad para formatear el tiempo (ej. 1:30)
	function formatTime(seconds) {
	    const minutes = Math.floor(seconds / 60);
	    const secs = Math.floor(seconds % 60);
	    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
	}

	// Inicializar la visualización de la duración una vez que los metadatos se cargan
	audioPlayer.addEventListener('loadedmetadata', () => {
	    timeDisplay.textContent = `${formatTime(audioPlayer.duration)}`;
	});

    $('#configToggle').on('click', function() {
        $('#config').toggleClass('show');
    	$('body').toggleClass('noscroll');
    });

	$("#darkMode").on("change", function () {
		$("body").toggleClass("dark");
        localStorage.setItem("_playpod_dark", $('#darkMode').is(':checked'));
	});

	$("#playerAudio").on("change", function () {
		$("audio").toggleClass("hide");
		$("#newPlayerAudio").toggleClass("hide");
        localStorage.setItem("_playpod_playerAudio", $('#playerAudio').is(':checked'));
	});

    $("#otro-bt").on("click", function (e) {
        if ($("#otro-txt").val() == "" || $("#otro-name").val() == "") {
			customAlert("Introduce nombre y rss");
        } else {
			episodios.push({url: $("#otro-txt").val(),
				name: $("#otro-name").val()});
			localStorage.setItem("_playpod_episodios", JSON.stringify(episodios));
			actualizarProgramas();
			paginacion = 1;
	    	cargarEpisodios();
		}
    });

	$('#jsonFile').on('change', function(e) {
	    var archivo = e.target.files[0];
	    if (!archivo) return;

	    var lector = new FileReader();
	    lector.onload = function(e) {
	        try {
	            var datos = JSON.parse(e.target.result);

	            if (!Array.isArray(datos)) {
	                throw new Error("El JSON no es un array");
	            }

	            var valido = datos.every(item => 
	                typeof item === 'object' &&
	                item !== null &&
	                'url' in item &&
	                'name' in item
	            );

	            if (!valido) {
	                throw new Error("Cada elemento debe ser un objeto con 'url' y 'name'");
	            }
    
				customConfirm("¿Estás seguro de guardar la lista subida?")
			        .then(function(ok) {
			            if (ok) {
			                episodios = datos;
							localStorage.setItem("_playpod_episodios", JSON.stringify(episodios));
							actualizarProgramas();
							paginacion = 1;
			    			cargarEpisodios();
							$('#config').scrollTop(0);
			            }
			        });
	        } catch(err) {
	            customAlert("Archivo JSON inválido: " + err.message);
	        }
	    };

	    lector.readAsText(archivo);
	});
	
	$('#uploadEpisodios').on('click', function() {
   	 $('#jsonFile').click(); // simula clic en el input oculto
	});

    $("#downloadEpisodios").on("click", function (e) {
		var json = JSON.stringify(episodios, null, 2);

		var blob = new Blob([json], { type: "application/json" });

		var url = URL.createObjectURL(blob);
		var a = $('<a>')
		  .attr('href', url)
		  .attr('download', 'playPod.json')  
		  .appendTo('body');

		a[0].click(); 
		a.remove();   
		URL.revokeObjectURL(url);
    });

	$("#play").on("click", function () {
		if ($('audio')[0].src != '') {
			if($('audio')[0].paused) {
				$('audio')[0].play();
				$("#play").removeClass("play");
			} else {
				$('audio')[0].pause();
				$("#play").addClass("play");
			}	
		}
	});
	
	$("#rewind").on("click", function () {
		$('audio')[0].currentTime = Math.max($('audio')[0].currentTime - 10, 0);
	});
	
	$("#forward").on("click", function () {
		$('audio')[0].currentTime = Math.min($('audio')[0].currentTime + 10, $('audio')[0].duration);
	});	

	$("#playLast").on("click", function (x) {
		play(x.target.dataset.mp3, x.target.dataset.podcast,x.target.dataset.min, '');
	});

	$("#tituloApp").on("click", function() {
	    clickCount++;

	    // Reinicia el contador si pasan más de 1.5s entre clics
	    clearTimeout(clickTimer);
	    clickTimer = setTimeout(() => clickCount = 0, 1500);

	    // Si se han hecho 5 clics seguidos
	    if (clickCount >= 5) {
	        clickCount = 0; // reiniciar contador
		    customConfirm("¿Estás seguro de eliminar la cache?")
		        .then(function(ok) {
		            if (ok) {
		            	$.ajax({
							type: 'GET',
							url: "https://salvacam.x10.mx/playPod/clear_cache.php",
							//url: "servidor/mix.php",
							dataType: 'json',
							success: function(data) {
							},
							error: function(xhr, type) {
				            	console.log("Error al borrar la caché");
							}
						});
		            } else {
		                console.log('El usuario canceló');
		            }
		        });
	    }
	});

	window.addEventListener('online', actualizarAvisoConexion);
	window.addEventListener('offline', actualizarAvisoConexion);
 
    $("#playLast")[0].dataset.mp3 = localStorage.getItem("_playpod_mp3");
    $("#lastPodcast").html(localStorage.getItem("_playpod_title"));
    $("#playLast")[0].dataset.podcast = localStorage.getItem("_playpod_title");
	$("#lastTime").html(parseInt(localStorage.getItem("_playpod_time")/60));
	$("#playLast")[0].dataset.min = localStorage.getItem("_playpod_time");

	var darkMode = localStorage.getItem("_playpod_dark");
	if (darkMode != null && darkMode == "true") {
		$('#darkMode').prop('checked', true);		
		$("body").toggleClass("dark");
	}
	
	var playerAudio = localStorage.getItem("_playpod_playerAudio");
	if (playerAudio != null && playerAudio == "true") {		
		$('#playerAudio').prop('checked', true);
		$("audio").toggleClass("hide");
		$("#newPlayerAudio").toggleClass("hide");
	}

	actualizarAvisoConexion();

    setInterval(myTimer, 30000);

	actualizarProgramas();
	cargarEpisodios();

	navigator.mediaSession.setActionHandler('play', () => {
    	//console.log('▶️ Play pulsado desde notificación');
		$('audio')[0].play();
		$("#play").removeClass("play");
  	});

	navigator.mediaSession.setActionHandler('pause', () => {
		//console.log('⏸️ Pause pulsado desde notificación');
		$('audio')[0].pause();
		$("#play").addClass("play");
	});

	var lastShakeTime = 0;

	function getShakeThreshold() {
	  var raw = $("#shakeInput").val();
	  var value = parseFloat(raw);
	  return Number.isFinite(value) && value > 0 ? value : 14;
	}

	function getCooldownMs() {
	  var raw = $("#cooldownInput").val();
	  var value = parseFloat(raw);
	  return Number.isFinite(value) && value > 0 ? value : 800;
	}

	var savedThreshold = localStorage.getItem("playpod_shake_threshold");
	if (savedThreshold !== null) {
  		$("#shakeInput").val(savedThreshold);
	}

	var savedCooldown = localStorage.getItem("playpod_cooldown_ms");
	if (savedCooldown !== null) {
  		$("#cooldownInput").val(savedCooldown);
	}

	$("#shakeInput").on("input change", function () {
	  const value = parseFloat($(this).val());
	  if (Number.isFinite(value) && value > 0) {
	    localStorage.setItem("playpod_shake_threshold", String(value));
	  }
	});

	$("#cooldownInput").on("input change", function () {
	  var value = parseFloat($(this).val());
	  if (Number.isFinite(value) && value > 0) {
	    localStorage.setItem("playpod_cooldown_ms", String(value));
	  }
	});

	window.addEventListener("devicemotion", (event) => {
	  var acc = event.accelerationIncludingGravity;
	  if (!acc || acc.x === null) return;

	  // Magnitud total menos gravedad aproximada
	  var magnitude = Math.sqrt(acc.x ** 2 + acc.y ** 2 + acc.z ** 2);
	  var delta = Math.abs(magnitude - 9.81);
	  var threshold = getShakeThreshold();
	  var COOLDOWN_MS = getCooldownMs();

	  const now = Date.now();
	  if (delta > threshold && now - lastShakeTime > COOLDOWN_MS) {
	    lastShakeTime = now;
	    $("#play").trigger("click");
	  }
	});

	if ('serviceWorker' in navigator) {
	  navigator.serviceWorker.register('./sw.js')
	    .then(() => console.log('Service Worker registrado'))
	    .catch(err => console.error('SW fallo:', err));
	}

});
