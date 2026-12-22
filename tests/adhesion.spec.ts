import { expect, Page, test } from '@playwright/test';
import { choisirOption, choisirPremiereOption, remplirDate, remplirTexte } from './helpers/antd';
import { donneesAdhesion } from './helpers/testData';

/** Remplit les champs obligatoires du formulaire d'adhesion ; la profession, facultative, reste a la charge de l'appelant. */
const remplirAdhesion = async (page: Page): Promise<void> => {
    const donnees = donneesAdhesion();
    await page.goto('/adhesions');

    await choisirOption(page, 'titre', 'Monsieur');
    await remplirTexte(page, 'nom', donnees.nom);
    await remplirTexte(page, 'prenom', donnees.prenom);
    await remplirDate(page, 'dateNaissance', donnees.dateNaissance);
    await remplirTexte(page, 'numeroEtRue', donnees.numeroEtRue);
    await remplirTexte(page, 'codePostal', donnees.codePostal);
    await remplirTexte(page, 'ville', donnees.ville);
    await remplirTexte(page, 'mobile', donnees.mobile);
    await remplirTexte(page, 'email', donnees.email);
    await remplirTexte(page, 'confirmationEmail', donnees.email);

    // Les cotisations proposees dependent des tarifs ADHESION en base : on prend la premiere,
    // qui est un montant fixe et n'ouvre donc pas le champ « Montant » libre.
    const cotisation = await choisirPremiereOption(page, 'idTarif');
    expect(cotisation, 'La premiere cotisation ne doit pas etre le montant libre').not.toEqual('Autre');

};

const validerAdhesion = async (page: Page): Promise<void> => {
    await page.getByTestId('consentement').check();
    await page.getByTestId('valider-adhesion').click();

    await expect(page.getByTestId('adhesion-result')).toBeVisible();
};

test('un visiteur peut creer une adhesion', async ({ page }) => {
    await remplirAdhesion(page);
    await validerAdhesion(page);
});

test('un visiteur peut creer une adhesion avec une profession', async ({ page }) => {
    await remplirAdhesion(page);

    // Le referentiel ROME n'affiche aucune option avant 2 lettres ; la recherche ignore les accents.
    await page.getByTestId('profession').click();
    await page.keyboard.type('electricien');
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
    await expect(page.locator('.ant-form-item').filter({ has: page.getByTestId('profession') })
        .locator('.ant-select-selection-item')).toContainText(/lectricien/);

    await validerAdhesion(page);
});
