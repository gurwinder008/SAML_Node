var express = require('express');
var router = express.Router();
const passport = require('../passport');
var msal = require('@azure/msal-node');
const useragent = require('useragent');
const Saml2js = require('saml2js');
const { azureUserHandler } = require('../controller/index.controller');
const { Organizations } = require('../helper/config');
const bodyParser = require("body-parser");

var {
    msalConfig,
    REDIRECT_URI,
} = require('../authConfig');
const msalInstance = new msal.ConfidentialClientApplication(msalConfig);

const userAgentHandler = (req, res, next) => {
    const agent = useragent.parse(req.headers['user-agent']);
    const deviceInfo = Object.assign({}, {
        device: agent.device,
        os: agent.os,
    });
    req.device = deviceInfo;
    next();
};

/**
 * This Route Authenticates req with IDP
 * If Session is active it returns saml response
 * If Session is not active it redirects to IDP's login form
 */
router.get('/signin/:id',
    passport.authenticate('saml', {
        successRedirect: '/',
        failureRedirect: '/login',
    }));

// app.get('/login/onelogin', passport.authenticate('openidconnect', {
//     successReturnToOrRedirect: "/",
//     scope: 'profile'
// }));


router.get('/login/sso/callback/:id', userAgentHandler, async (req, res, next) => {
    switch (req.params.id) {
        case Organizations.Azure:
            const data = {
                code: req.query.code,
                codeVerifier: req.session.verifier,
                redirectUri: REDIRECT_URI,
                scopes: ["User.Read"],
            }
            try {
                const tokenResponse = await msalInstance.acquireTokenByCode(data);
                azureUserHandler(req, res, next, tokenResponse);
            } catch (error) {
                next(error);
            }
            break;
        case Organizations.Google:
            console.log("herer");
            break;
        default:
            console.log("gereere");
            break;
    }
})


router.post('/login/sso/callback/:id',
    bodyParser.urlencoded({ extended: false }),
    userAgentHandler,
    passport
        .authenticate('saml', { failureRedirect: '/', failureFlash: true }),
    (req, res, next) => {
        const xmlResponse = req.body.SAMLResponse;
        const parser = new Saml2js(xmlResponse);
        req.samlUserObject = parser.toObject();
        next();
    },
    (req, res) => { console.log(req.samlUserObject) }
)

module.exports = router;