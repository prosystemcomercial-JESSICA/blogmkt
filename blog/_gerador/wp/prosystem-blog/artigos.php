<?php
/**
 * Gravação de artigos do blog: usada pelo importar_wp.php (WP-CLI) e pela entrada do Orbit (REST).
 * Os dois caminhos gravam os mesmos campos, então o post sai com o mesmo visual.
 *
 * Orbit: POST /wp-json/psb/v1/artigos (senha de aplicativo de um usuário que pode publicar), corpo = um item do
 * manifest.json do wp_pacote.py + "capa_url" (https). Publica na hora e devolve {"id", "link"}.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Garante as categorias do blog e devolve slug => term_id. */
function psb_ids_categorias() {
	$nomes = array(
		'farmacia' => 'Farmácia',
		'padaria'  => 'Padaria',
		'gestao'   => 'Gestão',
	);
	$ids   = array();
	foreach ( $nomes as $slug => $nome ) {
		$t = get_term_by( 'slug', $slug, 'category' );
		if ( $t ) {
			$ids[ $slug ] = (int) $t->term_id;
			continue;
		}
		$r = wp_insert_term( $nome, 'category', array( 'slug' => $slug ) );
		if ( is_wp_error( $r ) ) {
			return $r;
		}
		$ids[ $slug ] = (int) $r['term_id'];
	}
	return $ids;
}

/**
 * Cria ou atualiza (mesmo slug) um artigo com os campos do visual, o SEO do Yoast e a capa.
 *
 * @param array       $a            Item do manifest.json.
 * @param int         $ordem        Valor de _psb_ordem.
 * @param string      $arquivo_capa Caminho local da imagem de capa ('' = não mexe na capa).
 * @param string|null $status       Status a aplicar; null = rascunho se novo, mantém se já existe.
 * @return int|WP_Error ID do post.
 */
function psb_gravar_artigo( $a, $ordem, $arquivo_capa, $status = null ) {
	require_once ABSPATH . 'wp-admin/includes/image.php';
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';

	$cat_ids = psb_ids_categorias();
	if ( is_wp_error( $cat_ids ) ) {
		return $cat_ids;
	}
	if ( empty( $cat_ids[ $a['categoria'] ] ) ) {
		return new WP_Error( 'psb_categoria', 'Categoria desconhecida: ' . $a['categoria'] );
	}

	$existente = get_posts(
		array(
			'name'        => $a['slug'],
			'post_type'   => 'post',
			'post_status' => 'any',
			'numberposts' => 1,
		)
	);
	$dados     = array(
		'post_type'      => 'post',
		'post_title'     => $a['titulo'],
		'post_name'      => $a['slug'],
		'post_excerpt'   => $a['resumo'],
		'post_content'   => $a['conteudo'],
		'post_category'  => array( $cat_ids[ $a['categoria'] ] ),
		'comment_status' => 'closed',
		'ping_status'    => 'closed',
		'post_author'    => 1,
	);
	if ( $status ) {
		$dados['post_status'] = $status;
	}
	if ( $existente ) {
		$dados['ID'] = $existente[0]->ID;
		$id          = wp_update_post( wp_slash( $dados ), true );
	} else {
		if ( ! $status ) {
			$dados['post_status'] = 'draft';
		}
		$id = wp_insert_post( wp_slash( $dados ), true );
	}
	if ( is_wp_error( $id ) ) {
		return $id;
	}

	// Metadados do visual
	update_post_meta( $id, '_psb_chamada', $a['chamada'] );
	update_post_meta( $id, '_psb_faq', wp_slash( wp_json_encode( $a['faq'], JSON_UNESCAPED_UNICODE ) ) );
	update_post_meta( $id, '_psb_toc', wp_slash( wp_json_encode( $a['toc'], JSON_UNESCAPED_UNICODE ) ) );
	update_post_meta( $id, '_psb_cta', wp_slash( wp_json_encode( $a['cta'], JSON_UNESCAPED_UNICODE ) ) );
	update_post_meta( $id, '_psb_whats', $a['whats'] );
	update_post_meta( $id, '_psb_ordem', $ordem );
	update_post_meta( $id, '_psb_relacionados', wp_slash( wp_json_encode( $a['relacionados'] ) ) );
	if ( ! empty( $a['rotulo'] ) ) {
		update_post_meta( $id, '_psb_rotulo', $a['rotulo'] );
	}
	if ( ! empty( $a['destaque'] ) ) {
		update_post_meta( $id, '_psb_destaque', '1' );
	}

	// SEO (Yoast)
	update_post_meta( $id, '_yoast_wpseo_title', $a['seo_titulo'] );
	update_post_meta( $id, '_yoast_wpseo_metadesc', $a['seo_descricao'] );
	update_post_meta( $id, '_yoast_wpseo_focuskw', $a['palavra_chave'] );
	update_post_meta( $id, '_yoast_wpseo_opengraph-title', $a['og_titulo'] );
	update_post_meta( $id, '_yoast_wpseo_opengraph-description', $a['og_descricao'] );
	update_post_meta( $id, '_yoast_wpseo_twitter-title', $a['og_titulo'] );
	update_post_meta( $id, '_yoast_wpseo_twitter-description', $a['og_descricao'] );
	update_post_meta( $id, '_yoast_wpseo_primary_category', $cat_ids[ $a['categoria'] ] );

	// Imagem de capa (importa uma vez só)
	$img_titulo = 'Capa: ' . $a['slug'];
	$anexo      = get_posts(
		array(
			'post_type'   => 'attachment',
			'title'       => $img_titulo,
			'post_status' => 'inherit',
			'numberposts' => 1,
			'fields'      => 'ids',
		)
	);
	$anexo_id   = $anexo ? (int) $anexo[0] : 0;
	if ( ! $anexo_id && $arquivo_capa ) {
		$tmp = wp_tempnam( $a['imagem'] );
		copy( $arquivo_capa, $tmp );
		$anexo_id = media_handle_sideload(
			array(
				'name'     => $a['imagem'],
				'tmp_name' => $tmp,
			),
			$id,
			$img_titulo
		);
		if ( is_wp_error( $anexo_id ) ) {
			return $anexo_id;
		}
		update_post_meta( $anexo_id, '_wp_attachment_image_alt', $a['og_titulo'] );
	}
	if ( $anexo_id ) {
		set_post_thumbnail( $id, $anexo_id );
	}
	return (int) $id;
}

/** Próximo número de _psb_ordem (depois do maior que já existe). */
function psb_proxima_ordem() {
	global $wpdb;
	return 1 + (int) $wpdb->get_var( "SELECT MAX(CAST(meta_value AS UNSIGNED)) FROM {$wpdb->postmeta} WHERE meta_key = '_psb_ordem'" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
}

/** Entrada do Orbit: publica um artigo do manifest. */
function psb_rest_publicar( WP_REST_Request $req ) {
	$a = $req->get_json_params();
	foreach ( array( 'slug', 'titulo', 'resumo', 'categoria', 'chamada', 'conteudo', 'faq', 'toc', 'cta', 'whats', 'relacionados', 'imagem', 'seo_titulo', 'seo_descricao', 'og_titulo', 'og_descricao', 'palavra_chave', 'capa_url' ) as $campo ) {
		if ( ! isset( $a[ $campo ] ) ) {
			return new WP_Error( 'psb_campo', 'Falta o campo ' . $campo, array( 'status' => 400 ) );
		}
	}
	if ( 0 !== strpos( $a['capa_url'], 'https://' ) ) {
		return new WP_Error( 'psb_capa', 'A capa precisa de um endereço https.', array( 'status' => 400 ) );
	}
	require_once ABSPATH . 'wp-admin/includes/file.php';
	$capa = download_url( $a['capa_url'], 60 );
	if ( is_wp_error( $capa ) ) {
		return new WP_Error( 'psb_capa', 'Não consegui baixar a capa: ' . $capa->get_error_message(), array( 'status' => 400 ) );
	}
	$existente = get_page_by_path( $a['slug'], OBJECT, 'post' );
	$ordem     = $existente ? (int) get_post_meta( $existente->ID, '_psb_ordem', true ) : psb_proxima_ordem();
	$id        = psb_gravar_artigo( $a, $ordem, $capa, 'publish' );
	wp_delete_file( $capa );
	if ( is_wp_error( $id ) ) {
		$id->add_data( array( 'status' => 500 ) );
		return $id;
	}
	return array(
		'id'   => $id,
		'link' => get_permalink( $id ),
	);
}

add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'psb/v1',
			'/artigos',
			array(
				'methods'             => 'POST',
				'callback'            => 'psb_rest_publicar',
				'permission_callback' => function () {
					return current_user_can( 'publish_posts' );
				},
			)
		);
	}
);
