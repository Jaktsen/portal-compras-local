@Library('master-library-bitbucket-new')_

// Node.js 17+ compatibility: Set OpenSSL legacy provider for Webpack 4 / Angular 8
env.NODE_OPTIONS = '--openssl-legacy-provider'
// Evitar que Puppeteer descargue Chromium en CI con restricción de red
env.PUPPETEER_SKIP_CHROMIUM_DOWNLOAD = 'true'

def param_Servidores = [
	servidor_desa_nombre    	: 	'dev',
	servidor_desa_alias			:	'HACKATON_DEV',
	servidor_desa_carpeta		:	'app-portal-recargas',
	servidor_desa_ambiente		:	'dev',
	servidor_feature_nombre 	: 	'dev',
	servidor_feature_alias		:	'HACKATON_DEV',
	servidor_feature_carpeta	:	'app-portal-recargas',
	servidor_feature_ambiente	:	'feature',
	servidor_calidad_nombre   	: 	'qa',
	servidor_calidad_alias		:	'HACKATON_QA',
	servidor_calidad_carpeta	:	'app-portal-recargas',
	servidor_calidad_ambiente	:	'qa',
	servidor_prod_nombre      	: 	'prod',
	servidor_prod_alias			:	'HACKATON_PROD',
	servidor_prod_carpeta		:	'app-portal-recargas',
	servidor_prod_ambiente		:	'prod'
]

angularPipeline([
	proyecto					:	'comprasclaro',
	rutaHashicorp				:	'comprasclaro/frontend',
	repositorio_nexus			:	'http://172.19.90.65:8081/repository/npm-proxy/',
	nexus_ip					:	'172.19.90.65:8081',
  	nexus_key					:	'53f40bd4-a312-3238-9388-556f047ea4c4',
	repositorio_nexus_modulo	:	'http://172.19.90.65:8081/repository/npm_angular_modules/',
	param_Servidores			:	param_Servidores,
	nodeOptions					:	'--openssl-legacy-provider'  // For Angular 8 / Webpack 4 compatibility
])