require('dotenv').config();
const passport = require('passport');
const { MultiSamlStrategy, OneLoginStrategy } = require('passport-saml');
var msal = require('@azure/msal-node');
const cryptoProvider = new msal.CryptoProvider();
const { AzureEntryConfig, Organizations, GoogleWorkspaceConfig } = require('./helper/config');

passport.serializeUser((user, done) => {
    done(null, user);
});

passport.deserializeUser((user, done) => {
    done(null, user);
});

const fetchSamlConfig = async (request, done) => {
    switch (request.params.id) {
        case Organizations.Azure:
            try {
                const { verifier } = await cryptoProvider.generatePkceCodes();
                request.session.verifier = verifier;
                let azureDetails = AzureEntryConfig;
                azureDetails.entryPoint = azureDetails.entryPoint + `&code_challenge=${verifier}`;
                done(null, azureDetails);
            } catch (error) {
                done(error);
            }
            break;
        case Organizations.Google:
            try {
                const googleWorkspaceConfig = GoogleWorkspaceConfig;
                done(null, googleWorkspaceConfig);
            } catch (error) {
                done(error);
            }
            break;
        case Organizations.OneLogin:
            try {
                let data = {
                    entryPoint: process.env.OL_ENTRYPOINT,
                    issuer: process.env.OL_ISSUER,
                    callbackUrl: `${process.env.OL_REDIRECT_URI}`,
                    cert: process.env.OL_CERT,
                }
                console.log(data);
                done(null, data);
            } catch (error) {
                console.log("errrr------", error);
                done(error);
            }
            break;
        default:
            break;
    }
};


// saml strategy for passport
const strategy = new MultiSamlStrategy(
    {
        passReqToCallback: true, // makes req available in callback
        getSamlOptions(request, done) {
            fetchSamlConfig(request, done);
        },
    },
    (req, profile, done) => {
        done(null, profile);
    },
);
passport.use(strategy);

module.exports = passport;