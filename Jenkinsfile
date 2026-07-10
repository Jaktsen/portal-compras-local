@Library('master-library-bitbucket-new')_

// Node.js 17+ compatibility: Set OpenSSL legacy provider for Webpack 4 / Angular 8
env.NODE_OPTIONS = '--openssl-legacy-provider'
// Evitar que Puppeteer descargue Chromium en CI con restricción de red
env.PUPPETEER_SKIP_CHROMIUM_DOWNLOAD = 'true'

angularPipelineNEW([
	proyecto					:	'comprasclaro',
	rutaHashicorp				:	'comprasclaro/frontend',
	carpetaInstalacion			:	'app-portal-recargas',
	aliasServidor 				:	'comprasclaro',
	nodeOptions					:	'--openssl-legacy-provider'  // For Angular 8 / Webpack 4 compatibility
])