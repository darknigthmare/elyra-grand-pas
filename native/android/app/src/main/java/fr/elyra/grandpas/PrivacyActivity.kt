package fr.elyra.grandpas

import android.app.Activity
import android.app.AlertDialog
import android.os.Bundle

class PrivacyActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        AlertDialog.Builder(this)
            .setTitle("Élyra · Confidentialité")
            .setMessage(
                "Avec votre accord, Élyra lit le nombre de pas par jour dans Health Connect. " +
                "Cela permet d’avancer dans le jeu après une marche, même écran éteint. " +
                "Le jeu demande uniquement les totaux des sept derniers jours au plus, lors d’une lecture " +
                "manuelle ou à la réouverture si vous avez activé cette option. Il ne modifie aucune donnée " +
                "de santé. Les totaux de progression restent sur cet appareil, sauf si vous exportez votre " +
                "partie. Si vous activez le widget, votre progression du jour et la prochaine découverte " +
                "sont également visibles sur l’écran d’accueil. Désactivez-le dans le jeu pour effacer sa copie. " +
                "Vous pouvez retirer l’autorisation dans Health Connect et effacer la partie dans Élyra."
            )
            .setPositiveButton("Fermer") { _, _ -> finish() }
            .setOnCancelListener { finish() }
            .show()
    }
}
