require('dotenv').config();

const AzureEntryConfig = {
    entryPoint:`${process.env.AZURE_ENTRYPOINT}&redirect_uri=${process.env.AZURE_REDIRECT_URI}&client_id=${process.env.CLIENT_ID}`,
    callbackUrl: `${process.env.AZURE_REDIRECT_URI}`,
    cert: process.env.AZURE_CERT,
}

const GoogleWorkspaceConfig = {
    entryPoint: `${process.env.GOOGLE_ENTRYPOINT}`,
    callbackUrl: `${process.env.REDIRECT_URI}`,
    cert: process.env.GOOGLE_CERT,
}

const Organizations = {
    Azure: 'azure',
    Google: 'google',
    OneLogin: 'onelogin'
}

module.exports = {
    AzureEntryConfig,
    Organizations,
    GoogleWorkspaceConfig
}