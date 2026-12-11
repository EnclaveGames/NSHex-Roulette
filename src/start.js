// An exception inside a frame would otherwise stop requestAnimationFrame for good and freeze the whole app
(function() {
	var step = Phaser.Core.TimeStep.prototype.step;
	Phaser.Core.TimeStep.prototype.step = function(time) {
		try { step.call(this, time); }
		catch(e) { console.error(e); }
	};
})();

var gameConfig = {
	scale: {
		mode: Phaser.Scale.FIT,
		autoCenter: Phaser.Scale.CENTER_BOTH,
		width: 640,
		height: 960
	},
	scene: [Boot, Preloader, MainMenu, Settings, Rules, Game]
}
game = new Phaser.Game(gameConfig);
window.focus();

// Usage tracking
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-8HFGZDXHEL');