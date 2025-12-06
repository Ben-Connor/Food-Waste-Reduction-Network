from .schemas import PrivateGithubUser, PublicGithubUser, DiscordUser


type TGithubUser = PrivateGithubUser | PublicGithubUser
type TOAuthUser = TGithubUser | DiscordUser
