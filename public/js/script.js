console.log("Script client chargé !");

document.addEventListener("DOMContentLoaded", () => {
    
    // 1. Faire disparaître les alertes (succès/erreur) après 4 secondes
    const alertBox = document.querySelector('.alert');
    if (alertBox) {
        setTimeout(() => {
            alertBox.style.transition = "opacity 0.5s ease";
            alertBox.style.opacity = "0";
            setTimeout(() => alertBox.remove(), 500); // Supprime l'élément après l'animation
        }, 4000);
    }

    // 2. Confirmation avant de supprimer quelque chose
    const deleteForms = document.querySelectorAll('form[action*="delete"]');
    deleteForms.forEach(form => {
        form.addEventListener('submit', (e) => {
            const confirmDelete = confirm("Êtes-vous sûr de vouloir supprimer cet élément ?");
            if (!confirmDelete) {
                e.preventDefault(); // Annule l'envoi du formulaire
            }
        });
    });

});