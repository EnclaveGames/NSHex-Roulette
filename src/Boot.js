class Boot extends Phaser.Scene {
    constructor() {
        super('Boot');
    }
    preload() {
        EPT.setWorldSize(this, EPT.isWide());
        EPT.Lang.updateLanguage();
        EPT.text = EPT.Lang.text[EPT.Lang.current];
        this.assetLoading = EPT.AssetLoading.watch(this);
        this.load.image('loading-background', 'img/loading-background.png');
        this.load.image('background-black', 'img/background-black.png');
        this.load.spritesheet('logo-roulette', 'img/logo-roulette.png', {frameWidth:450,frameHeight:123});
        this.load.spritesheet('logo-enclave', 'img/logo-enclave.png', {frameWidth:253,frameHeight:89});

        WebFont.load({ custom: { families: ['montserratbold'], urls: ['fonts/montserrat-bold.css'] } });
    }
    create() {
        if(this.load.totalFailed) {
            this.assetLoading.fail(() => this.scene.restart());
            return;
        }
        this.scene.start('Preloader');
    }
}