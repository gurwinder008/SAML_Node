async function azureUserHandler(req, res,next, tokenResponse) {
    try {
        req.session.accessToken = tokenResponse.accessToken;
        req.session.idToken = tokenResponse.idToken;
        req.session.account = tokenResponse.account;
        req.session.isAuthenticated = true;
        res.redirect('/');
    } catch (error) {
        console.log("er2", error);
        next(error);
    }
}

module.exports = { azureUserHandler }