from .oauth_provider import DISCORD, GITHUB
from ..lib.models.lib.consts import OAuthProviderName
from .oauth_provider import DiscordProvider, GithubProvider


OAUTH_PROVIDER_LOOKUP: dict[OAuthProviderName, DiscordProvider | GithubProvider] = {
    OAuthProviderName.DISCORD: DISCORD,
    OAuthProviderName.GITHUB: GITHUB,
}
