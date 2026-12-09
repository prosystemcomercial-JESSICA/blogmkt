<?php
/**
 * Importa os artigos do blog ProSystem como RASCUNHOS.
 * Uso no servidor:  wp eval-file importar_wp.php /caminho/para/import --user=1
 * Pode rodar de novo: atualiza o post existente (mesmo slug) em vez de duplicar.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$dir = isset( $args[0] ) ? rtrim( $args[0], '/' ) : '';
$man = json_decode( file_get_contents( $dir . '/manifest.json' ), true );
if ( ! $man ) {
	WP_CLI::error( 'manifest.json não encontrado ou inválido em ' . $dir );
}

if ( ! function_exists( 'psb_gravar_artigo' ) ) {
	WP_CLI::error( 'Ative o plugin ProSystem Blog 1.4.0 ou mais novo (ele grava os artigos).' );
}

foreach ( $man as $ordem => $a ) {
	$ja_existe = (bool) get_page_by_path( $a['slug'], OBJECT, 'post' );
	$id        = psb_gravar_artigo( $a, $ordem + 1, $dir . '/img/' . $a['imagem'] );
	if ( is_wp_error( $id ) ) {
		WP_CLI::warning( $a['slug'] . ': ' . $id->get_error_message() );
		continue;
	}
	WP_CLI::log( sprintf( '%s (ID %d) %s', $a['slug'], $id, $ja_existe ? 'atualizado' : 'criado como rascunho' ) );
}

WP_CLI::success( count( $man ) . ' artigos processados.' );
