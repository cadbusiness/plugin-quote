<?php

if (!defined('ABSPATH')) {
    exit;
}

/** Page « E-mails automatiques » : interrupteurs des e-mails envoyés au client par QuoteBuilder. */
class QuoteBuilder_Emails {
    const PATH = '/api/integrations/plugin/emails';

    public static function init() {
        add_action('admin_menu', [self::class, 'menu'], 10);
        add_action('admin_post_quotebuilder_emails', [self::class, 'save']);
    }

    public static function menu() {
        add_submenu_page(
            'quotebuilder',
            'E-mails automatiques',
            'E-mails automatiques',
            quotebuilder_capability(),
            'quotebuilder-emails',
            [self::class, 'render']
        );
    }

    /** Réponse de l'API : la liste des e-mails, ou null si elle est indisponible. */
    private static function call($args = []) {
        $response = QuoteBuilder_Settings::request(self::PATH, array_merge(['timeout' => 15], $args));
        if (is_wp_error($response) || wp_remote_retrieve_response_code($response) !== 200) {
            return null;
        }
        $body = json_decode(wp_remote_retrieve_body($response), true);
        return isset($body['emails']) && is_array($body['emails']) ? $body['emails'] : null;
    }

    public static function save() {
        if (!quotebuilder_user_can()) {
            wp_die('Droits insuffisants.', 403);
        }
        check_admin_referer('quotebuilder_emails');
        $checked = array_map('sanitize_key', array_keys((array) wp_unslash($_POST['on'] ?? [])));
        $enabled = [];
        // Seuls les e-mails affichés dans le formulaire sont modifiés.
        foreach ((array) wp_unslash($_POST['kinds'] ?? []) as $kind) {
            $kind = sanitize_key($kind);
            $enabled[$kind] = in_array($kind, $checked, true);
        }
        $result = $enabled ? self::call(['method' => 'POST', 'body' => wp_json_encode(['enabled' => $enabled])]) : null;
        wp_safe_redirect(admin_url('admin.php?page=quotebuilder-emails&saved=' . ($result === null ? '0' : '1')));
        exit;
    }

    public static function render() {
        echo '<div class="wrap"><h1>E-mails automatiques</h1>';
        if (!QuoteBuilder_Settings::connected()) {
            echo '<p>Connectez d’abord le site à QuoteBuilder.</p></div>';
            return;
        }
        if (isset($_GET['saved'])) {
            $ok = $_GET['saved'] === '1';
            echo '<div class="notice inline notice-' . ($ok ? 'success' : 'error') . '"><p>' . ($ok ? 'Réglages enregistrés.' : 'Les réglages n’ont pas été enregistrés. Réessayez.') . '</p></div>';
        }
        $emails = self::call();
        if ($emails === null) {
            echo '<div class="notice inline notice-error"><p>QuoteBuilder ne répond pas. Rechargez la page dans un instant.</p></div></div>';
            return;
        }
        echo '<p>E-mails que QuoteBuilder envoie à vos clients après une demande de devis.</p>';
        echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';
        echo '<input type="hidden" name="action" value="quotebuilder_emails">';
        wp_nonce_field('quotebuilder_emails');
        echo '<table class="widefat striped" style="max-width:640px"><thead><tr><th style="width:80px">Envoyer</th><th>E-mail</th><th>Quand</th></tr></thead><tbody>';
        foreach ($emails as $email) {
            $kind = sanitize_key($email['kind'] ?? '');
            $id = 'qb-email-' . $kind;
            echo '<tr><td><input type="hidden" name="kinds[]" value="' . esc_attr($kind) . '">';
            echo '<input type="checkbox" id="' . esc_attr($id) . '" name="on[' . esc_attr($kind) . ']" value="1"' . checked(!empty($email['enabled']), true, false) . '></td>';
            echo '<td><label for="' . esc_attr($id) . '"><strong>' . esc_html($email['label'] ?? $kind) . '</strong></label></td>';
            echo '<td>' . esc_html($email['when'] ?? '') . '</td></tr>';
        }
        echo '</tbody></table>';
        echo '<p class="description">Ces envois ne tiennent pas compte de l’état des commandes WordPress.</p>';
        submit_button('Enregistrer');
        echo '</form></div>';
    }
}
