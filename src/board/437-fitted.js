// The foot silhouettes come from the shipped cells (tools/art/arena/footing.py).
// They are independent of screen scale. Clip the source, never read it back or
// keep a second set of tinted frames. The idle and loading fronts are local.
const Foot437=(()=>{
  const rest={"cato":{"0":["QgJka5SDDohCjEyIXo6CmISahJh4lnaaaphknFqaUpZOlkIKcEJkQl5IYFJmWmZcXmRebGZsdGI=","QgJid6h5DpRCmEiUUpZmlHCYdK56rm6obKZoomKoWKhKpEIMeEJoQmhKYlBiVlpeXnhodmpsZmh2VnRM","QgJvgJxoB5JCjmiaaqxmpF6eWqRCEYZCdkJ4UG5eZmBqYGxmYG5eeGB8dIJ4gHh4cHJwbnxkgmQ=","QgGCgg6WQn5CemR+bHR0dIKIgpCAjHiIdohwmliaVJZU","QgJvaJR/BJJ4lniWepR8FoxClEyOTo5YkmCOYoxukHCMfpaAnHqieqJymm6eZpxgnliiWKJSnk6gSJxCC2ZCaFBqUmheamRwanRodGRyXnZSdkI=","QgJicKB1Co5CkFiWXpp2pnSkZKJgpFieVp5EC1hCXF5YYFhkUmZSamJybHBuaGpiakI=","QgJie5doE35CfkaCTHxOfFCETo5ajlyIXIZimGqiaKJknmSiWppWmlCUSpJEC3hCYkJeSFxWYmhiclJ2VnxqfHR4bEo=","QgF2hhaIQmpCcE50UHBYcGR0anR4cn5ugm6GcoiAgoR6gmiEZI5gjlyMWo5UiFKESg=="]},"damnatio":{"0":["QgJla5SEC4hCjEyIVo6EloaYhJqAmGqcVJZOlkIMcEJkQl5IYFBeVGJUZFhkXl5kXmxqanZi","QgJid6V4BVxsXnZkeGh4aG4OlEKYSJZQlFKUcqh6rniycKhupmiiZqhYqEqkQg54QmhCaEpiUGJWWmBcaGhmclh2VnZSclJyUHZK","QgJuf5xpCpJCkkyOTpBajGquZqxepF6eWqRCEIZCdkJ4UHBWamBmYmZoYGxeeGR+cIB4fnh4cnJ6aIJk","QgGCgROWQn5CflR8Vn5afGJ4aHpudHZ0gIiCkICQfIZwkGiSYJZclFiWVA==","QgJwaJSABJh0mnScdph4EZxCjEKUSpROjk6MVJBajGiObox+kIKieqJwnG6iVJ5OoEgLZkJoUGpSamRwanRodF52UHhQdkx2Qg==","QgJhcKB2CY5Cjk6YZJp0oHimdqRWoFSeRAxYQlhIXF5aYlBmUGhecGxwaGJsWGhUakI=","QgJie5hoEX5CfkaCSn5MgFKGUI5YjlyIYIhkmGqgaKJWnFaaUJRKkkQLeEJiQl5IXFRiaGJwUnhSemh8cnhuSg==","QgF0hheIQmpCakhyUHBicmRyanRsdnJyfmyCboZ0hnyCgoCCfIZ6gmaGYIpikF6MToRK"]},"decimus":{"0":["QgJla5SDEYhCjE6KXIpwjniOgI6EloSagJp2lnKWYpheml6cVpZOlkIMcEJkQl5KYlZoXGZgXmRebGZsdGJ0UnBI","QgJidqV4E5RCmEaWUpBUkFiYWJZklGaUcqR4rniudKhyqm6iaKJaqE6mRKRCE3hCaEJoTGJSYlxaYFxoYGhccl52aHZoamZmamBwXnRWeFR4UnRS","QgJuf55pDJJCkEiSWo5olGquaK5iqlyiXpxankqkQhGIQnBCdkh4UnBWbGBoZF5yXnhmfnCAeH5ybnhkgmCAXIRW","QgGCghKWQn5CgFR8VnxqeHJ0dHKCioKQgJB8jHqOdIZ0hnCKaoxill4=","QgJwaZSAEZxCjEKUSpROjk6QaIx0jICQgpqAmnqidqJymHCcZJxaolQJaEJqUGheamhwanRmclZ0VHZC","QgJicaB3Eo5CkEiOSo5OlFaUXJhgnHCadqR2pnSmaqJkolyeUp5GmkaaQg1aQlhIXE5cXlpiVGJSalxwaHJubG5maGJqQg==","QgJie5ppIFJ8anx0eHJubmxuVmxQbkpyRnpIfkSCTIZMjlSOXIhgiGSUZpZqmmqiaKBYmlaaUJROkEJiQl5IXlBcUmJeYmo=","QgF1hhiMQmpCbk50TnBidmZ0cnp0eHZyeHR+boJuhnqGhnqAaoRkjmKQWo5ShlKESoZGjEY="]},"don":{"0":["QgJla5SEDoBCiESMTIxQiFSOhJiEmnqYdphqnFaaUJZOlkIKcEJgQl5OYFJkVGZeXmRgbGhqdmI=","QgJkdqp6D5RCmEiUTpZglHCYdKx8sHyucqhsqGiiZqhYqEikQg94QmhCaEpgUF5eWmBcZFpqXnZkeGp0ZnBoZHZWdE4=","QgJuf5xqDJBCjEqMUpBWjmiYbKRqrGaoXqJenlqkQhCGQnZCdlJwWG5eamBoaGBsXnpqgHiAcm6CYoRcglKGUA==","QgGCgQSgQpxEnEigSBeWQn5CgFB8Wn5cfF58bHR0coCEgoiAkn6OeIZ0hnCMboxqkmaSYpZemFqSWJZW","QgJwaJR9EpxCjEKUSpROjk6OVpBWjmSQaI5qjH6QfqR2pHCacJ5cpFSeTgtmQmhQalJoVGpkcGp0aHRWclJ0UnZC","QgJjcKB2BJxcnlygYJxgDY5Cjk6WXpZkmGacdqR2pnKmaqRopFieRppCDVhCXGJSZFJqYnJucG5oamZqYmZealhoUGpC","QgJke5ZoBIpIjkiOTIxMEX5CfkaCSoBShlCOWIZkmGqgaKBgomCiXJ5cnlaYVJhOkkQUeEJiQl5IXFZiZmJwWHJUeFR8anx0eHRycHJwaG5mcGJuXG5ObEhySA==","QgF0hheIQmpCakhyUHBUcGR0ZnZ8bIJuhnyEfoCCfoRwgm6CZIRiimKOYI5WiFKEUIJI"]},"thraex":{"0":["QgJka5SEFqhCgEKIRIxMjFCIVIpaiGiKaIpwkHyQhJqCmGicZppQlk6WVJRWkEiWSJhEDXBCZEJeSF5UYlRmWmRiXmZebGZsdGJ0VHBG","QgJjd6V4C2hMYlBcYF5sWnJieGh0ZmZ0WnZSaFYRlEKYRpZOlFKUVpZWlF6UcJx2rHiueK5urGyiaKhYqEqkQgZoSHBKcEZ4RnhCaEI=","QgJuf55pFXpQblZsXmheZmpgbl5yYHxwgHh+dnhydnJufGSCZIJafFyAVHxUfFp4WAeSQo5olmquaKBaoEykQgd2QnZGekZ8Sn5GhkaGQg==","QgGCgRR+Qn5eemZ6bnR0coCMgpCAkHqOdoh2hnKQZJZgllqMVI5QikiWSJZC","QgJvaJSAFZxCjEKUSpROjE6OUo5gjGSMao5sjICQgqJ4oHKccJ5colqiUpxOnEqeSgpmQmhibGhwanRodGR0WHhQdkx2Qg==","QgJicaB1DY5CkFaUXJZkmmiadJ52pnSmaKRmplyiWJ5EC1hCWFZcXlJmUmpccGxyal5sWmpUakI=","QgJie5dnDn5CgE6ETo5ajFyIXohkmGqiaKJenFacUJRKkkIWeEJiQl5IXFZgYmJwWnJSeFJ6aHxyeHJucGxyYm5gbk5qTGhSYlJgTmRIdEY=","QgF1hgR+Un5YeFp4VhGGTHhUcFRwaHZudnhugm6GdoaCfoR2hG6CbIZijmKOUohSCGBCaEZuTnJOeEx4RoZGiEI="]},"trajan":{"0":["QgJka5SEDIhCikqIZI56joSYhJqEmGqaapxSlk6WQg5wQmRCXkheVGJUZl5gYl5sYmxsanRidFp2VnBG","QgJid6Z5EJRCmEaUTpZaklyWZJRyqnqueq5yqnCoaqRoqE6mRKRCCnhCaEJoSmBQXGBcdmh4aGZ4VHZQ","QgJuf5tqC5JCkkyOUJBYjmqYbK5mpmKmXKBYpEIShkJ2QnZQbFpsXmZgZGpgbF56aoB4fnh4cnRycHxmgmSCVoZS","QgGCgRF+QnxieGZ6cHZydHZ0gIyCkH6OeIh2iG6WXJpcmliYVpZC","QgJwaJOABJZ2mnSaeJh4GJxCjEKUSpROjk6OVIxWkF6MYo5yjHSMgJCCloCieKBwnG6eYqRgpFqiWqRSnk6gSAlmQmheamZyanRodF54UHZMdkI=","QgJicKB1CY5Cjk6WZJpqmnamdKRWoFCeRApYQlhIXmRSZlBqYnJucG5oamJqQg==","QgJie5loDH5CfkaOWohgiGScaqJqoFyeWpxSlEqSRBN4QmJCXkhcVGJuWnJadlR2Unxkemx8dHh0dHBycm5wbHJgbl5uSg==","QgF2hhSIQmpCakhwTnBkdnB2eHB6cn5ugm6GdIiEgIRmjGKQXI5SiFSITIRK"]},"tullia":{"0":["QgJla5SEBJRWllaYWJRaDohCikqMYopmjGyKco50joSWhpqAmGScVJZMlkIMcEJiQlxIXlJgUmpcaGBiXmBiYGxqanRk","QgJid6Z4C5RClkSWdKh6rniqdKhqomisRqZGpEINeEJoQmhIZExiVlxgXnhieGh2aGJwXnRYdEw=","QgJuf5xpDZJCklCQUpBajlqOaJJqqmisZJ5aolSiTKRCFIZCdEJ2UHBYalhsXmRmZGpgbl5yYHpogG6Aen56enBydGyEYIJQhkw=","QgGCgRNiQmhEbEh+RnxodHZ0gIyCkICQdoh2hnCOao5mkmSSYJhalEyUQg==","QgJvaJSAHWRCalZoWmpkcGp0aHZOcExuSHBGfEaESoZGkEaQYo5ikG6MgJKConqicpxwmmqgXKJaoFSkSqBKnEI=","QgJicKB0GFZCXF5aZFJmVGxicm5wbmhoYmpEeEiQRo5QklqWXJZmmmaacp52pnSmaKJeolaeQg==","QgJhfJhoJVJ6ZH5yeG50bnJ0cHBqcFJuTm5KeEJ+SIBOhE6OWJJakFyIYIhkmGqiaKJemlSaUJRIlEacRp5CZEJeSlpKWlJcVGRuWnBadlJ4","QgF0hhqIQmZCck5uVnBYcmp2cHZ2cnhyfm6Cboh2iIR+hHCAboJkhmCMYIheilySXI5ajlSKVIRM"]},"aulus":{"0":["QgJla5SCBZp6lniOeo6CmIIEak5uTG5QbFAoXmpobHZidlxyWHJEeEZ4THxMfkiGRohMjE6KYox0mHSYcJZulGaYYphelF6UWoxYjlCQTpZSmkigRqJKrEauUrpStkJgQl5KXk5kUmZeYGI=","QgJid6V4DWBUXlxaYFxkWnJedmR4aHZmaGhgbF5sWmZUFJJClkaUUpZyoHiueK5wqG6gYqRYolKeUppOmkqeSKRQpkyqSqpEqEIVMk40UjhUPFhAVkJQRlJGWEhYSlJQUlJWWFhYTlpMbFBuVHJUeEaOQjZC","QgJuf5xpF3JCdkZ2UnhSeFZ+VoBaglqGSJBGjlSSWo5qomqsZqheol6iWppanFSgUJ5GokIYSEJAZkBwSnJQcFZoZGZmamBuXnpsgHaAeHpwdHBqdmh4YoBifl54YHBaalhoRG5C","QgF4gRBGRERWRl5EaFJ2VnxggIiCkICSfIx6im6aaKZgplyYQg==","QgGEgg9GXlJuXHJeeoKEkoKefKZ8rHS4brhkyFbMRshCTEI=","QgGZexRSamZ0gniQfqB6qHyseqx2vHS8bMZoxF7OWMZIzkJWQlhIXEpeYFJm","QgJje5R0JlJ4WHxsfHR4cG5wXG5Wbkp2RHxEiEyMWohejGSKdJB2oHCucLpqwF6+UMBMvkRkQmJGXEZaTFxMWlJgVmBMakxqVmJcZGxcclp2UnY=","QgJ0hrJiJmZCakhySnhUgFCEVoJcemB2YHZcclpwYnRkeHJsgmyGcIh8hIZ6gnCAYo5gjlaGTIhEkkKSRpxGnFKkVKRWqlaqXK5crmK0YrxcuEI="]},"cassius":{"0":["QgJlapSEBJh4kHqOhJiEGl5GXlRkVGZcalxoYGBiXmpmbHZicER2RohEikiIWIxojHSYdJhylHCWXppamlKWTpZCYEI=","QgJid6V4DpRCmEaWUpRUllyUcKB4rniucKBmoF6mXKxGqkIQkEJoQmhKYlBeYFpiWnJedmh2ZmhqYHBedFh2SnpGikY=","QgJuf5xpHl56cIB4fnp6cHRybHZqeGSCYohehFCISJBIkFqOaqRqrGaqXp5cnFagUJ5GpEJwQnZIeFJ0WGpcamJgbgRKQlBEUkhUQg==","QgGCgSFQRFBGWEZaSmBKYFBmTmhUblJ4VHhEfER8TH5MfGJ+ZnR0dICIgpJ+knyMeoZ0hm6MbIpilmCcWJxQkkySSJZIlkI=","QgJvZ5R/HkxCSkZQSFJMWkxeUGhQalhoWmpmbmh0ZnRSeFJ6VoBSilaQUpJajmKMfpSAoniicppunGSaXKRSpEygQg==","QgJib6B2GlJqZHJsbmpEbEJ0RnBQclaIWI5UmGCcdKR2pmqkaKBQpEqsSq5EtkS2QlRCXE5eYFpkUmY=","QgJke5hoBrBCnkKeUKhSqkyuTCJUemp8dHhuYmxUbkp0RoZKjlaOXIheiGKOZphqomikZKBiolyaVJpQlE6USJJGkkJiQlhKWFJeWGJaYGBkZmRsYHBYcg==","QgF0hgR+UIJOglKAUhmWQmRCaEh2THRQblJwZHZqdnZwenB+bIJuhnKIgoCGeoRygnCCZIZijmKOVoZQgkiKRA=="]},"varinius":{"0":["QgJla5SDBJBUlFSWVpJYFIhCikiQTI5SilaIZoxoim6QeI6ElISagphwmlaWVJZMkEqSSJZIlkINcEJkQmBIYFBoXl5mXmxobHRidlxyVHROcEg=","QgJieKV4BJxKoEqgTJ5OEJRCmkaUUpRwmHSkeLB4rm6obqZmoGKoWqhQpEymRKRCFHhCaEJoSG5IcE5qTmpWZlZmUmJSXFxaXl54aHhmZnBccFB0TnJIeEg=","QgJuf55pDpJCkkyOTpBajmCOaJRsnGiuaKxcpFygWKBIokIYhkJ2QnhQfFB8WHhadlZwVmxeaGBkal5wXnhmfnCAeH52dnJ0cmyAYoBcglaASoZG","QgGCgheWQoBCfFZ+Xnhoem5yeHSAhoSQgI54hnSGbpBsjmSSYpJWllKWTpBSjkqQSJZI","QgJvZ5KABJR2mHiWfpJ8HJxCjEKSSJhKmE6OVI5YklqSYIxijG6Qbox+kIKWgJh8nnyidqJwnHCYap5koFymWqZWmlKaTp5MCmhCalZoXmpkcGh0ZHRYeE50SnZC","QgJicKB1EY5CkkqOUJBWlFaSXJZgmnSkdKZopF6iXKJSnk6eSpxImkIOWkJaVl5cWmRSZFJqYnJscG5uamxsVmhUaEZmQg==","QgJgfJZoBGh0bHJsdmh2BGROZk5oUGRSEIBCgkSCTIZOjFiQWoxeiF6GYphqomiiZp5koFiSSpJEFHhCYkJeSGBSXFJeYGRkYnJQeFB6Vnxeemh+dHhyYG5ecFRuTmhOaEw=","QgF0hgSIXIpcjF6IYAR6Un5Uflp2WAR+TIJKgk6ATgR2SnpMeFJ2UhaIQmpCbkZuTnRQcGh4bnR4cnhyfm6CboZ2hnyAhH6CYpJckliMVoxSiFKESg=="]},"arenosus":{"idle0":["QgAbrGikYpZeeF5uYG5aelKCWohajFSORohEYlhgZmJqam50Zo5moGqkbp5yhHhceFx6cn6cfKxy","PgAhikCCQnRQbGJiamJ0ZnZsdnBoeGSGYoZglGCcZpZwiHxwgnCEjH6icKRoomCUWJJWkFaOWHpahkiMSIxOklScUp5K","PAAHeF58YnxudHZudmpubGYenj6GPIA+eEZ4Vm5WblpkYmJoYnJqfHp+gnSGYJRsmHKYepSAmnycdpxokFyCVoBIhkSMRJZIoEiiRqJC","PAAJYGZoZHpkjmiObIZ4enhmcGBqGlhkWGxedHSAiICQephsnGyodqhylmSOVohUfEh8RIJAkECWPH48dEJ0THxWhFqEXmZcWmA=","PAAHmGaSdIx4bnhccl5udGYWdDxyTHhQkFyQXnpeZGJUbFR2Xnx4gJh8oGamZqZkomSeWpZUgkx4RnpAgjw=","PAALkl6WbpJ0hnp2fmp8ZnpkdmhwdGSKXBhkPGRAZkRuRHhQjFSOWoRabGJecl5+ZoR0hnaEioCaeKByoGycaJZSjkx+SnRCcjw=","QAAgXkZeSmBMek6KaJJolm6WdJB8iIB4fmpwaGRsXmpcZGZkcGh6coKAiIyGloKeeJ5smGKKXIZWiEyGSnJGbEJkQg==","RgAdVmRYbGB0bHp+gJiCooCoeKZumGSIXnhedFZ4VnpSilCMTIpIbExoUmpcdmaIZpZsoHSeeIp6dnhicA=="]},"brutum":{"idle0":["PAASWjxaWmR8YpJslnySenZ+coR0hJKMlJyUoJCceqBwoGSkXqY8","PAAEknyWfJZ+lIAbRjxGSE5WTGBIZkpwXnxkfHR2foqOlpyUoJKkiriGuoK6erB2qnKqaLRcymDUVtRSzk7QSM48","PAAgRIBGhEyGbIh0gHB0dHJ0bnBmemSCZoZyloa2iLqCun62eLputmSuZKxgvFLIQuo8QjxEPkhUTF5KYkZkRnJIdg==","PAAgSERGVk5iTmxKbkx2SHxIhkqIUopehl6OYpRslnaQgo6IiIiEfnyEbpJumnqoeq50uHK6brZoqGKoXLRIuDxMPA==","PAAVXDxcTlhcYnJihmaSbph4lH6GfHSCcIR4goaIlpiWnoSgbKZiqFqkTqQ8","PAAZSDxQVFhcVmRIaEZsSHJcemR6bm58boJ+eIR6ipSWoJSijqKIroq0iriEsmK4WLpKtDw=","PAAhFjw4QkRSUl5SYkpiSmhEbkRySnZGgkqGZIhshHZ4fmaEZI5kkGaObpB4jH6MgpSItIa6hLxqumS2YrReuFS8Pr48","PAAEbHhudnB6bHwaMjwwSDJOLFAwWjZgQlxMXFZqVnJGfkiGXIpejmSUcpZ+jo5ykHSSeqZ8uGy0WrRSuki4PA=="]},"commodus":{"idle0":["PAAKhDyKTohUjHySgpSAkm6WWJRQljwNfDxoPGZObmhmcmh2cHR4aHZidlRySHZCfkI=","PAAMijyUSJBMjmiKaopumHaidqBwlmqeTJo8EH48bjxyUG5WbHJuenR+dnx4dHRydmR8WnxUeFJ4Tn5O","PAAEhlCITopShlQSeDyAUnpYdG5wcnB6en6IfoZ4fnJ+boBskG6cappmkGKYPpg8A248ckJ0PA==","PAAEikiMToRUhkoQbjx6QnpkeGZ4bIBsgHJ8dHx8lHyWdpJyjHKKbJhSljw=","PAAWbDxqSG5abGpycHZsdlx4THZAikCOSIpOimyMcIhyinqUdphymGyUappImDw=","PAAXZjxiSGpoYGxgcmx2dnR2bnJsck5uRng+ekSEQohcimCIapB0lHSWcpRWjkCSPA==","PAAHdkp6SoJeemR4YnhWclADikKSPIo8EII8bDxoUnBwZnZifHx6fnR6cnxqim6QbJBmjGSERoBA","PAAEeD56PnhGdEQTbDxoSHZibmRqbnxufnR2gHiEfISEgIpyhnKGVHxUfFCETohIjDw="]},"glykon":{"idle0":["PAAodD5ySnZQfFKETpBakF6MYIhceFpyXHBgZmBiZlxoYGpicFxyXHRofnqCjoKkfKh2mHyKfIh+en50eG56ZnhkbHBkiGSMZpBslGyaaJpYfkA=","PgAndj5yRoZQiFqGXnxcdmBsXmJiYmpablx4aoJ0gpCApHiqbqpopGSmcKBymniSeoh6fH52emh6ZnRgdl50Xm5kcGRsbGZ8ZIZoklqSRn5C","PAAFhlqGXJBemmKWXCaeQpo+kD6MQHhEdEp6TnhWclpwYmpiZmZeaFx0YnxwgoaEkoCidqRumnCYeH5+fHxyfm58bHhkeGZuaGp0anpmflyEWoRIikaaSJ5G","PAAtmjyKPIJEbk5qVmheXl5eYmhgZmpibGZyYHRmfG6CioSWgqJ4om6abpx4kniQfIJ8en5weGh4aHJscHBqcl6GYJRmnGycaJ5klGKQXpBciFx2WHhSgk6QQJRA","PAANbmR0YpBmnm6edJh2mHiSfIx6hHx+fHx6cnwcgjyGPoZEbFRkYFhkWGhWalRwVm5YamRkbH56go6CnnykdqRqnmyeZJZkjlx6XnZceFaIToxGjDw=","PAAEoGqibKJwnnAKdmZ6ZJJknGyccJh4hnyEeH52eG4dcDyAPoRAhEZuYGZgXGZWcFh4XHpccGpmbmhwbnh8gICSgKJ4pmiiZp5onGCUYoxcgFyAWI5GjD6KPA==","PAAHhmSMYpZmnGycdJB0hmokYD5mRHRAgECERIBYflxwXGJkYnBccFx0ZIB4hHiCboJofGJ6ZmxsZnhifmR+bIJ2jHyYfKRyomigZJpmll6OXohcjEKGPGI8","PAApZkJmSm5MdkZ4QnxCgEaIWIheelp6XGxcZmRgZGRuXnBecmaAfISMhKB+oHyQgoqAfIB2gHJ6bHxmeGZqcGSKZJJylnagcKBqnGKUYIpIgDx2PA=="]},"leaena":{"idle0":["PAAZaDxoWG5yboJ4iHiObI5skHyQenB8bIRsiHiGio6MjpKKlISUhJaSlpSWkICUYphYmDw=","PAAErICyhLCKrIgwUDxSQlpKWk5SVFpwYnhwcm5qdmZ2Ym5cblJwUHZShF6Eaop+iIaSkJ6KnoaWjJCKkISYhJR+lGyYZpxmonKkhKyMtIq4hriEtoSueqxgslq2ULhQ0ljaTthI0kbUPtI8","PAAEUF5UXlRiUGQrAVQBWAFUGlQyTEJCTE5MUkBcQmhGak52VnhagGyAbHhgdF5oamJwYHBcdlSSWJZcmm6afKCCroKwfqp8qna6dr50vmy2aLBWvkzGPDw8MkQeThBQAU4=","PAAFIoAcgBaGGIocigZoZGpqYnpYelZyZGQiMng4eFJeUHJIdFCEUohohG6MfIh6gHJ+cHaAYoBchFqGVJBUkmKaaJpwnHKidLBusGqsaqZmplioSrI8UDxMSE5WRGQ=","PAAFfJJ8nn6ihKCElCNqPGxCZlBmWm5qbnhydHR0dnp2fnB+bIhujnKSfJB+hnqEenR+cn5ggmKCbIZuhn6ChIiMjo6UhJSAkH6QbppWmkyWQpY8","PAAE3oDkiuqK5oAHalBsXGZeZmJgYmBeZlIlTjxWSlJgSmJIalJuWm5eal5mYGRsanRqeGZ4VoBWhmKIapR2lHqSfJKCjoSKiIyMnJCmgqp4rnSubKhkqFyqWsh4zniyVrJCrjw=","PAAEsGqwcqx0rGwrOjxCTFJaTnBIdkh+Qn5EglaAWnZgdmRyZmJqWIBUllaYWphgnmSeaJRslHakdqZ+oH6igrKAwGrAZrZgslqyVr5CzkzmVP9U/1j/Vv9S/07wUNRIwjw=","PAAyJkwoUi5YSlBQXlpkWnZWglKEYohkkGKQYI5akF6UZpRsjm6AeGh4YHxciFqKUo5QkFKMXo5mhmaCbI5ulmiaVqZWqliqXKRopG6ebppqmm6icqhysGy4VLZOrkq0PC48LD4uRg=="]},"leo":{"idle0":["PAAfYDxeRlpKWlZUXFRiXGJgamZsanJudmyQfJB6fn54gHyGgISWiJiUlpJ4mHKecqBspmioUqZQpkakRKI+oDw=","PAAqTjxQQlhKUlpacmJ4bnRwanZmdmJwXGxScE50Tn5UflqCXIJkhmiIdoiIkpCajp6KnoaUfpZ0oniigqyMtIq6hLB8sHS2crpmxlzWYN5W3lDYTtY8","PAAuAVgBWAFUElQeUjJMREBKSkxSQFxAYEp0UnZagGqCbn5uemp2YnRgaGhicGB0UoJSllicgK6CsoC0drp2wHLAbrZoul6+Wsha0FDSSuI8PjwyRBhOAVABTAFMAVA=","PAAGInwagBaGFowajCCIBMhsxmzCdsZ2BWZkampielh4VnIlMHg6dlBgUmZKckp4UohmhG6MfIiAhoCCeH5yfHB2fmKCVIxQjliSWJJkmmiacqZ0qHCwbq5oqGSoULBQtka6Rr5AxDxQPExGTFg=","PAAHfHB+cn58gH6AgnyEeoQFhGyGbIZ+gn6CdhZqPGpEZFhubHCEbIZsjHKSfJR8ooSihpiCioyMlISUgJB+kmqcVpxOlkKYPA==","PAAG3nzghuaM6ozqhuJ8BmpObFxiYGBaZFZmUCI4PEZISE5OTlJeRmZIalpuXmRkaHRqeGh4Un5ShmSObo5yknSQgoqIjIyWkKCOooaucq5upmCmXKpaxnbQeMJssliwPA==","PAAErGqwbK50qnItHjwuSjRWOl5CXkZmTmZMckB6QH5EglSAWHxadmB2ZnBmXGpWflKSUphYml6gZKBolGySdJR2nHaggrSAwGrAZrJcvEDaUO5U/1T/Wv9Y/1T/TP9Q6E7WSMI8","PAAtIlIiWCpgOlxMakxyUHJUeFCCWIhYkGSUboxweHZufGx6XoJaglSIUI5QkFaOXoRogGiAaopwjm6YZppanFSoVqpcpGSaappunnKocrBqtla2UK5KtDwqPChO"]},"moechus":{"idle0":["PAASfDxyRHBKcF52bHZ8fnx8coJugoCKgopwkGCQVo5UkEqORoQ8","PAAEeGB8YH5memYlUkBYTGhQaFhsXGhibnB2cnpqfmqCboR6hnyOfIp0imqObJB2mHqaeJp0mHCWZpxgqmKuXq5aqlioTqRGoEaeSpRKjkR6PnI+ZEQ=","PAAiwES2QrI8pDyeQI4+dkBsRFhSTFY+Vj5aSl5OYmZaZl5iYGJmZm5wdnh2cmp8YIZgimaMdpZ2nm6YZphinl6oULpMvko=","PAAEbmxybHBybHAcqDyEPIA+aFJmVmJYYmBWalBuUHJYcmRwanh0eHh6fnqAdnx0enCEYoZkjnCWbphqlGaUXKBApEA=","PAAPijx2PHJEdFRwVnBidnB2fH5+iniKapBgkFaMVI5E","PAAEdGB2YnRmcmQWWDxgQGpaamRkbG5udGp6bIBoiHCEeIZ+kHyQeJhuonKwcqxsnFyYUoA+fDw=","PAAlQERETFhQXlpqZGhwYnJidmx4dHB0ZHhihmCMZoxqiGyKcoxyjnaUeJp0nmyeaJpknFywYMJawli0VqhSlESKQHY+YkBcPE48SkI=","PAAjsECcRI4+hj5yRGxKYkpgRlxGWE5WWFJaUmBkXm5qanZuenB+dH54fHxuimqOYpBikmaMaoxulHCYbJxinF6YWppQpkywRA=="]},"tholo":{"idle0":["PAAEkHyUepR+kn4kYDxcSmRMZlxsamxsZmpkbmhwaHJicmJ2bHZ2aHJgdExwRohEjEqKUIxyjnSWdJR4jniOgJCCloSafJp2lnSaWphQmkyiTKA8","PAAEbnhyeHR6cHwEanJwcHJ0bHQfYjxaWmhMbkpqVGxaaGpodmx+dIB2fnZ0cmp6WH5EkESQPpRAlkaSSpJgjGiMbpx4qHimbqJsmm6aZKRGoDw=","PAAeaDxmVGhebmRwYnY8eDyAUHpUel5ycG5ybnp6gIiCin6EfIR2gHp8eHxwgGqGbKJqoGScYJhklGSSXpw8","PAAEjEiOSJBKjEwXYjxeTGZUZlh4YHZkdmyCaoJ0fHZ8foZ+mnqadpRykHaMdIxqkmaSXpZanE6aPA==","PAAWYjxcXGheZmZucHRudGxyaHRgfF6OYIxukHKKdIx6knqecp5smGiYYKRcnDw=","PAAEcD5yPnBKakQaXj5cRGZoXmhabFhsXHRydnRwcGxyZopejl6KZIxskHKYdJpskmyUaJhollicVqZOojxgPA==","PAAJdkZ6RoRcgl58XnpidmB2VHBMFZg8iDyGPoI8aDxkTm5ybHhkdGJ6Xnpefnp8fnp+dHhyeGh+apJskmKaUg==","PAAfnDxkPGZGcFJwVnZccmZsYmxoZGhkbG5ufGp+cH54gniAfHp6fIJ2gnaGgISMdohwiFSEUopGlEieVKBcolw="]},"ursa":{"idle0":["PAAEfFyCWoRefF4TWjxcWGBkZHpikm6UfJJ+jHp4fHCEboZ4hJCIlJaWnpCceKRapjw=","PAAFkHKUdJZ4lICQfBxGPEZITlhMYEhmSG5efGp6bnZ0cn6EgIyQlJ6SpoqsirqEunyudqhuqGKwXMhg0lbSUspOzkjMPA==","PAAbRoJIhm6IdIJweHRubmR+YoRmiHSSgJKGtoi6gLh4um60ZKxkrF7EROg8QjxEPkhUTF5KYkZk","PAAaSERGVk5iSIRKiFKKXoZejmSUcJR6joSMiIh+fIJukm6YeKB6tHS6brpqqGCoXLRKtjxMPA==","PAAWXDxcTlhcYnBihGiWcJh4lH6EfH5+cIBwhHaChoiUjJaYlJ6InnKmXqROpDw=","PAAZSjxQVFhcVmRQZEZsSnJcemZ6bm58boJ+eIR6iJSWnpSiiKyKtoi4frR0smK4WLpKtDw=","PAAfGDw8RFReVGJMYkhqRnRKdkp4RnxGgkqGZohqhHpufmSEYpJkjmqOdJB2joSUiLKGuIS6gLpqtF64VLw+vjw=","PAAEcHJwfGqAbHYbNDwySDZOLlIuVjhgUFxYYlhwRnxGgk6IXIhgkmyWdJSCjIx0knaYeqZ8rHa0crhssli6SLg8"]},"valencia":{"idle0":["PAARfjxyRnJgdm52fHx8fHCCboR6goCIfoZ6iniOXpBKiECCPA==","PAAjUkBYTGhQaFhsWmpgbGh0bHBydnJ4bHxoeGZ4YHxegGKCdoZ8jHyIdIpsjmyQdph6mnaWdpZknl6oYK5eokSeSphKdj5kRA==","PAAEnFKiUqJUnlYivkS2RLA8pDycQnhCbERYUkxWPlY+WkpeTmJmWmheYmBiZHB2eHR2cnBwcmh4ZHxehmCIYoxsjHaUdpxumGyYYqhQukw=","PAAFdmh2anJybnJsbhqoPIY8fkBoUmJgVmxSbFByZG5qeHR2eHp8eoB2enR6boRghmCIaIxqjnCWbpJolFqaUp5C","PAAOijx2PHJGdFRyVnBgdmh4foJ6iHqKapBgjFSORg==","PAAEdmB4ZHJmcmAVWDxiQmhWalhqbm5ucmp6bIBmiHCIdoR4iHyMfJhsrnKucJpcmFKCQHo8","PAAnQkRGTFhQXlZeWmJaamRocGJyZHZodnBwcGx0bHRieGCIXo5ojmyIbohwjnCQdpZ2nmyeaJhimlqmXrRewlrCWLRWqFKOQmRCXDxQPEpE","PAAEhGCGZoBofmIEblpyWnRecF4EZlhqVmpaZloisECcRIo+aEpiSl5EWE5YWFJaUmBkXm5obnJqdGp2cn50fnJ4eHh8bohsjGKUYpRojmyObpJwmmKaXpZcmliaUKZMsEQ="]},"zora":{"idle0":["PAAEfkyCToRafFoWcDx0RnZYclhuVmpeanZkdmJ6aHxueHB8gn6QfJZ2lnCebqRqpGiWZohajjw=","PAASbDxuQHhKelp2XmxebHJudnZ8eIKQfJh0mFqKVopSjEiQRJQ8","PAAVWkBWRFhKcEh+TH5ccF5sbm52dnyOfJCAlICUeJh0mFyQUohSiEyWPGo8","PAAfaDxsPmxGXk5eUmJYbFhyTnRMfFB8VHhWeFpyXnJibmJsZl5mXmxsbG52eHyGfJJ4mHCYXJRUilKMTKJIsjw=","PAAYSjxKPlI8WkB0RHZQcFJsWmpwXnJeeGZ6bnZ4fI56lnSWap5qnGSWZJRWilKMRLY8","PAAEjk6OUoZShk4VUDxQPl5IdEx0UmxWaFxocnCCeIJ8fIp6knaUcpJanFiiUqJOlEaUPpg8","PAAEcFpyWHRccFwVajx4SHhSdFRoVmh0cnyEfIiCkIKQeJR0kl6MWIJQgkyQSKhKqkSkQJY8","PAAFdFp4WHxcfF54XhRsPG5AdEh2UmxWaGBodGp4dn6IfpJ4oHqicpZykmSIXoZYiEqSQJQ8"]},"aulusF":"QgJhfaeABld5V31afmp7Z3VhcjI3QzJVM1k5WjtePl5BWUNZRV1JXUtXVl1ZU2ZWZlliWllmWWtdbmNtY2dqZWddclp5TYtLjkmVSpVdkV+Vb5J6pYGpf62Dr4Kvf6l+qnaib6VrolqdWplWmk2iTqlLqUmjR6FC","cassiusF":"QgAdm0JlQmVLbVFtVm9WcVF1UnVXbllxa3Vvdn5uiXGOdpF6j4OCg3J+b4FlhWOJao5pkVaGU4VOikqVSg==","soldierF":"QgJjb6N+E41CmU2WW5FdkV+WYZNplXaSeqmBsX6ud6V2omOlYqVbp1qmSqFCEXtCZUJlRmlKaVJhV15iV2Zaa2NuZ3JqcWtpb2Z1WXdXdlE=","amazoniaF":"QgAKgYJ7gnqJcoZvh2+OdZF7j3uNgYkbnkJqQmZFZktrTmtRclZyW3Zddl9xYnFvd357f4F9gWuHZ49nj1+NXY9WiVqHVYNShkmKRppH","slaveF":"QgAHc0Z5Rn5Ke1N2UnZLckoZikJrQmlFak5tUWtZcV1xZ25rc292f3qCeYZuiW6NdpF/i4GFhn6FaY9mj1eGV4JSgk0=","royaltyF":"QgF1jARzWXdXe112XgR2S3pKe053TxOJQmlCaUduS25VcVdvZnV2coVtim+OgYeDg4diil6PXo9TiVOFTw==","heroF":"QgJlbaN9CnVaZlNfVl5hWmZbbl5vb2pvY3JiD41CmUqTYpZ7n3ujf7F+sXupdaZirV2tWqpZqk6jQgRpR3lGekJpQg==","veteranusF":"QgF6jRhpQmlLcVZyeXZ7dn9ygnOLfY+BjX+Fg4KDeoF5f2+Ha4llhmGPXY9ai1mKU4VPiUI=","venatoreF":"QgJhgKV/D41CmUqZUZVVlV2SXpZ6qoKvgbF7pnOma6tdp0mjQhB6QmlCZ1FfVlpjV2VXaltvW39egWZ/ZnJua3JfeVl2TgRZQlJDUUlVSQ==","damnatioF":"QgF2jBGJQmlCaUtxVnFtdnt2hm2Kb46DhoV6gm2GZ49lj1OJU4VPAztCQUlKQw=="};
  const paths=new Map(),soles=new WeakMap();
  let motion,pending,plinth,shade;
  // What the aim recorder needs to know about the image being drawn: the
  // silhouette it is cut to, and whether it is only a shadow on the sand.
  const aim={cut:null,shadow:false};
  // A dropped or hanging request must not freeze a match on idle. Keep asking
  // in the background, never on a draw tick. After three failures or 12 seconds
  // figures move uncut (their old base shows) until the outlines arrive.
  let failed=0,since;
  // Built on first use: the Ranked referee loads this file without a canvas.
  let whole;
  const uncut=()=>whole??=new Path2D('M-450-450h900v900h-900z');
  function start(){
    if(pending||motion)return;
    since??=performance.now();
    pending=fetch(assetURL('foot437-01.json'),{priority:'low',signal:AbortSignal.timeout?.(30000)}).then(r=>{
      if(!r.ok)throw Error('Foot contours unavailable');
      return r.json();
    }).then(data=>{motion=data}).catch(()=>{
      const wait=[800,3000,10000][failed++]||30000;
      setTimeout(()=>{pending=null;start()},wait);
    });
  }
  function path(code){
    if(!code)return null;
    let p=paths.get(code);
    if(p)return p;
    const raw=atob(code);
    let i=0;
    const next=()=>raw.charCodeAt(i++);
    p=new Path2D();
    // The part of the image above the plinth always passes through.
    p.rect(-450,-450,900,450+next()-128);
    const count=next(),points=[];
    for(let j=0;j<count;j++)points.push(next()-128,next()-128);
    if(count)soles.set(p,points);
    while(i<raw.length){
      const n=next();
      if(n<3||i+2*n>raw.length)return null;
      p.moveTo(next()-128,next()-128);
      for(let j=1;j<n;j++)p.lineTo(next()-128,next()-128);
      p.closePath();
    }
    if(paths.size>=224)paths.delete(paths.keys().next().value);
    paths.set(code,p);
    return p;
  }
  function outline(id,key,face,bare){
    const m=key==='idle0'||key===0||key==='0'?rest:motion;
    if(!m&&(failed>2||performance.now()-since>12000))return uncut();
    return path((bare&&m?.['-'+id]?.[key]?.[face])||m?.[id]?.[key]?.[face]);
  }
  function clip(p,x,y,k){
    const m=ctx.getTransform();
    ctx.translate(x,y);ctx.scale(k,k);ctx.clip(p,'evenodd');
    // Aiming (403) rings and hit-tests exactly the pixels left visible here.
    aim.cut={p,m:ctx.getTransform()};
    ctx.setTransform(m);
  }
  // A path clip on every figure of every frame is expensive in Safari (7 ms
  // for eight figures on a Mac). A picture drawn a second time is cut once at
  // its own resolution and kept. Cells are small (43 to 148 KB), 6 MiB at most.
  const cells=new Map(),ids=new WeakMap(),kept={bytes:0,made:0,drawn:0,on:true};
  try{kept.on=localStorage.getItem('flavius_cutcelloff')!=='1'}catch{}
  let lastId=0;
  const idOf=o=>{let i=ids.get(o);if(!i)ids.set(o,i=++lastId);return i};
  // k = silhouette units to source pixels. null = draw it through clip().
  function cell(art,p,sx,sy,w,h,ax,ay,k,eager=false){
    if(!kept.on||!p||p===whole)return null;
    const key=idOf(art)+':'+idOf(p)+':'+sx+':'+sy;
    let c=cells.get(key);
    // A corpse needs the cut alpha on its first draw for the contact mask.
    if(c===undefined&&!eager){
      cells.set(key,null);
      if(cells.size>160)drop(cells.keys().next().value);
      return null;
    }
    cells.delete(key);
    if(!c){
      c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);
      c.src=art.src;c.from=art.from||[sx,sy]; // which picture this is, for diagnostics
      const g=c.getContext('2d');
      g.translate(ax,ay);g.scale(k,k);g.clip(p,'evenodd');
      g.setTransform(1,0,0,1,0,0);
      g.drawImage(art,sx,sy,w,h,0,0,w,h);
      kept.bytes+=c.width*c.height*4;kept.made++;
      for(const old of cells.keys()){if(kept.bytes<=6291456)break;drop(old)}
    }
    cells.set(key,c);kept.drawn++;
    return c;
  }
  function drop(key){
    const c=cells.get(key);cells.delete(key);
    if(c)kept.bytes-=c.width*c.height*4;
  }
  // A turned bronze edge, limestone inset and short radial chisel cuts.
  // One small, deterministic texture regardless of quantity, pose or zoom.
  function stone(){
    if(plinth)return plinth;
    const c=document.createElement('canvas');c.width=320;c.height=204;
    const g=c.getContext('2d');
    g.translate(160,81);
    const disk=(r,y,fill)=>{
      g.beginPath();g.ellipse(0,y,r,r*.5,0,0,2*Math.PI);g.fillStyle=fill;g.fill();
    };
    const metal=g.createLinearGradient(-159,0,159,0);
    ['#301c10','#945229','#ffdb89','#955125','#6f3918','#ac6e39','#573214','#211712'].forEach((c,i)=>metal.addColorStop(i/7,c));
    disk(158,40,'#231710');disk(158,36,metal);disk(158,30,'#422616');disk(156,26,'#3d4741');
    for(let i=0;i<60;i++){
      const a=Math.PI*(i+.5)/60,r=Math.sin(a);
      g.fillStyle=i%3?'#251e19':'#b8854f';g.fillRect(Math.cos(a)*155,77*r+8,Math.max(1,3*r),17);
    }
    disk(159,12,'#301f15');disk(159,8,metal);disk(158,3,'#ffdc92');disk(157,0,metal);
    disk(145,0,'#322820');
    const limestone=g.createLinearGradient(-90,-68,60,63);
    limestone.addColorStop(0,'#c2ae89');limestone.addColorStop(.55,'#958268');limestone.addColorStop(1,'#746251');
    disk(140,0,limestone);
    g.save();g.clip();
    let seed=1234567;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
    for(let i=0;i<2200;i++){
      g.fillStyle=rand()<.5?'#2b211729':'#fbe2ae31';
      g.fillRect(rand()*280-140,rand()*140-70,rand()*6+.5,rand()*1.8+.5);
    }
    g.scale(1,.5);
    for(let i=0;i<16;i++){
      g.rotate(Math.PI/8);g.fillStyle='#483729aa';g.fillRect(98,0,44,3);
      g.fillStyle='#f6e7b170';g.fillRect(98,3,44,2);
    }
    g.beginPath();g.arc(0,0,98,0,Math.PI*2);g.strokeStyle='#564433';g.lineWidth=3;g.stroke();
    g.restore();
    return plinth=c;
  }
  function contact(){
    if(shade)return shade;
    const c=document.createElement('canvas');c.width=c.height=96;
    const g=c.getContext('2d'),v=g.createRadialGradient(48,48,0,48,48,48);
    v.addColorStop(0,'rgba(24,14,7,.58)');
    v.addColorStop(.45,'rgba(37,22,10,.40)');
    v.addColorStop(1,'rgba(37,22,10,0)');
    g.fillStyle=v;g.fillRect(0,0,96,96);
    return shade=c;
  }
  function ground(x,y,width,pc,outline){
    const r=width*.5;
    ctx.save();
    const on=SETTINGS.bases101!==false;
    const radius=r*(on?1.3:.96);
    aim.cut=null;aim.shadow=true;
    ctx.drawImage(contact(),x-radius+1,y-radius*(on?.24:.33),2*radius,radius*(on?1.1:.82));
    aim.shadow=false;
    if(on)ctx.drawImage(stone(),x-r,y-r*81/160,width,r*204/160);
    aim.shadow=true;
    const feet=soles.get(outline);
    if(feet){
      const u=width/(187.96*MINI_BASE);
      for(let i=0;i<feet.length;i+=2){
        ctx.drawImage(contact(),x+(feet[i]-20)*u,y+(feet[i+1]+7)*u,40*u,17*u);
      }
    }
    aim.shadow=false;
    // Owner, 18 October (398): no rings under figures, bases or not. The
    // plinth repeats the seat colour only where 398's old rings are on.
    if(on&&pc&&B1B106.off){
      const arc=(color,w)=>{
        ctx.strokeStyle=color;ctx.lineWidth=w;
        ctx.beginPath();ctx.ellipse(x,y+.11*r,r*.97,r*.5,0,.30*Math.PI,.70*Math.PI);ctx.stroke();
      };
      arc('#241d14',Math.max(3,r*.17));arc(pc,Math.max(1.4,r*.095));
    }
    ctx.restore();
  }
  return {start,outline,clip,cell,kept,ground,aim,front:id=>path(rest[id+'F'])};
})();

// Optional fitted art. The stock board retains projection, glide, draw
// order, markers, effects and all rules. No extra animation loop.
const Fitted437=(()=>{
  const shots = new WeakMap(), drawn = new WeakMap();
  const motion = new WeakMap();
  let actors, paintTime;
  const attempted=new Set();

  const {profiles,limits}=FighterPages;
  // Kill switch flavius_castfiveoff=1: the last five printed fighters go
  // back to the stock board art. Everything else stays as it is.
  const five=new Set(['varinius','thraex','cato','trajan','damnatio']);
  const cast=FighterPages.cast.filter(f=>{
    try{return !five.has(f.id)||localStorage.getItem('flavius_castfiveoff')!=='1'}catch{return true}
  });
  const supported=[...profiles,...cast];
  const kill=(()=>{try{return localStorage.getItem('flavius_fittedoff')==='1'}catch{return false}})();
  let game,requested,pages,controller,misses=0,draws=0,failures=0,loading=false;
  const available=!kill&&!window.ASSET_DATA&&location.protocol!=='file:';
  function currentDetail(){
    if(available&&!Object.hasOwn(limits,SETTINGS.fighterDetail))SETTINGS.fighterDetail='standard';
  }
  currentDetail();
  function detail(){
    if(!available||!an100On()||!eventLive()||S.ed94)return 'classic';
    const name=SETTINGS.fighterDetail;
    return Object.hasOwn(limits,name)?name:'standard';
  }

  // A kit can introduce a profile, never change an established identity.
  // The original event loadout also covers enabling detail after a trade.
  // Keep presentation data off the player, save, and network snapshots.
  const identities=new WeakMap();
  const kit=(right,left)=>profiles.find(f=>right===f.weapon&&left===f.shield);
  const stock=(p,f)=>p.wR?.key===f.weapon&&(p.wL?.key??null)===f.shield;
  function profileFor(p,fallen=false){
    if(!p||(!p.alive&&!fallen)||p.exited||p._onlTok||p._onlSc||p._onlLook)return null;
    const C=CLASSES[p.cls];
    if(!C||C.sculpt||C.tok||C.look?.sculpt||C.custom&&t93ForCls(p.cls))return null;
    // A recruit keeps their own portrait. The miniature uses the class
    // sculpt (or the female rig with the recruit's actual hand equipment).
    // Resolve once per seat, independently of trades and borrowed weapons.
    const printed=cast.find(f=>f.cls===p.cls);
    if(printed&&!C.custom){
      // A studio preview or an opponent snapshot may be a detached copy.
      // Only a real seat can own a live condition page.
      if(Wounds480.mask(p)&&!S?.players?.includes(p))return null;
      Wounds480.observe(p);
      if(!p.mgrGid&&!p.saved&&!p.fem)return printed;
      if(identities.has(p))return identities.get(p);
      const record=p.mgrGid?mgrWorldAny()?.glads?.find(g=>g.id===p.mgrGid):
        p.saved?LUDUS_CACHE.find(r=>r.id===p.saved):null;
      const female=record?.fem??record?.portrait?.fem??record?.look?.fem??p.fem;
      const f=female?cast.find(a=>a.cls==='amazonia'):printed;
      identities.set(p,f);
      return f;
    }
    if(Wounds480.mask(p))return null;
    if(identities.has(p))return identities.get(p);
    let f=profiles.find(a=>p.cls==='cc_'+a.id+'Study');
    const initial=AN100.gear?.get(p)?.sig;
    if(!f&&initial){
      const [,r,l]=JSON.parse(initial);
      f=kit(r,l);
    }
    if(!f)f=kit(p.wR?.key,p.wL?.key);
    if(f)identities.set(p,f);
    return f;
  }
  function pageFor(p,clip,face){
    const actor=actorFor(p),id=actor.role;
    return (stock(p,actor.profile)?'':'bare-')+FighterPages.pageName(id,clip,face);
  }
  // A file fetched ahead (462) or a new request. One that failed ahead of
  // need gets its own second chance here.
  // Resting pictures of an opening, all fetched together (load below).
  const soon=new Map();
  async function file(url,signal){
    const early=soon.get(url.href)||pages?.ahead?.take(url.href);
    soon.delete(url.href);
    if(early)try{return await early}catch{}
    const response=await fetch(url,{signal});
    if(!response.ok)throw Error('Fighter file unavailable '+url.pathname.split('/').pop());
    return response.blob();
  }
  const asset=(folder,file)=>new URL(assetURL('fighters/'+folder+'/'+file),document.baseURI);
  async function decode(folder,info,signal){
    const blob=await file(asset(folder,info.file),signal);
    let image;
    if(typeof createImageBitmap==='function')image=await createImageBitmap(blob);
    else{
      const url=URL.createObjectURL(blob);
      try{image=new Image();image.src=url;await image.decode()}
      finally{URL.revokeObjectURL(url)}
    }
    if(image.width!==info.w||image.height!==info.h){
      image.close?.();
      throw Error('Invalid image size '+info.file);
    }
    return image;
  }
  const stats=()=>({...pages?.stats(),ahead:pages?.ahead?.stats()??null,requested,loading,misses,draws,failures});

  // Only invalidate the board once if several pages arrive in one frame.
  let scheduled=false;
  function refresh(){
    if(scheduled)return;
    scheduled=true;
    requestAnimationFrame(stamp=>{
      scheduled=false;
      if(!document.hidden&&an100On()&&eventLive())animDraw55(stamp);
    });
  }

  function cellInfo(rect,image){
    const [,x,y,w,h,ax,ay,unit]=rect;
    const meta={pxmm:unit*MINI_BASE/25.4,rows:{idle:[[y,w,h,ax,ay]]}};
    // 311 offsets its source by face × width. Give its blitter the
    // horizontal offset in those units, after the true facing is chosen.
    return {move:{meta,bm:{idle:{bm:image,y0:0}}},offset:x/w};
  }

  async function read(folder,name,signal){
    return JSON.parse(await (await file(asset(folder,name+'.json'),signal)).text());
  }
  function folder(info){
    if(info.cast)return info.pack+(info.bare?'/grips1':'/cast1');
    return info.bare?'hands1':'v1';
  }

  // Don't request three libraries, or any empty hands, for one printed
  // fighter in the starting kit. A failed optional bundle is local to its
  // owner. Re-equip from the current hand slots without touching the player.
  async function changeHands(actor,cache){
    // Tie auxiliary work to the live cache. A failed quality upgrade
    // cancels the pending tier, but the retained one can still change gear.
    const {profile,role}=actor,{signal}=cache;
    actor.changing=true;
    try{
      const [body,sockets]=await Promise.all([read(profile.pack+'/grips1',role+'-enhanced',signal),
        read(profile.pack+'/grips1',role+'-sockets',signal)]);
      if(signal.aborted||pages!==cache)return;
      const tier=cache.tier;
      Object.assign(tier,FighterPages.withHands(cache.stats().quality,tier,body,{[role]:sockets},profile));
      const cells=tier.hands.cells[role];
      const idle=await cache.request(cells[0][0][0],true);
      if(!idle||signal.aborted||pages!==cache)return;
      actor.body=cells;actor.sockets=sockets;
      refresh();
    }catch{
      if(!signal.aborted&&pages===cache){
        failures++;
        actor.retryAfter=Date.now()+10000;
      }
    }finally{actor.changing=false}
  }
  async function load(name,roster,signal){
    Foot437.start();
    const original=roster.some(f=>!f.cls);
    const legacy=async()=>{
      const [tier,extra]=await Promise.all([read('v1',name,signal),
        Promise.all([read('hands1','enhanced',signal),read('hands1','sockets',signal)]).catch(()=>null)]);
      FighterPages.validate(name,tier,profiles);
      if(extra)try{return FighterPages.withHands(name,tier,...extra)}catch{}
      if(!signal.aborted)failures++;
      return tier;
    };
    const printed=roster.filter(f=>f.cls);
    const [base,sets]=await Promise.all([original?legacy().catch(()=>{
      if(!signal.aborted)failures++;
      return null;
    }):null,
      Promise.all(printed.map(async f=>{
        const set=await read(f.pack+'/cast1',f.id+'-'+name,signal).catch(()=>null);
        const idle=set?.pages?.[f.id+'-idle'];
        if(idle&&!signal.aborted){
          const url=asset(f.pack+'/cast1',idle.file),blob=file(url,signal);
          blob.catch(()=>{});soon.set(url.href,blob);
        }
        return set;
      }))]);
    if(signal.aborted)return;
    let tier=base||{pages:{},cells:{}};
    if(name==='standard'&&original&&printed.length>=6&&S.players.length<=8)tier.guards=()=>{
      const inUse=new Set();
      for(const p of S.players){
        const shot=playing(p);
        const f=shot?(p===shot.p?shot.attacker:shot.defender):profileFor(p);
        if(f)inUse.add((stock(p,f)?'':'bare-')+f.id+'-idle');
      }
      return inUse;
    };
    for(const [i,f] of printed.entries()){
      try{tier=FighterPages.withCast(name,tier,f,sets[i])}catch{failures++}
    }
    const next=FighterPages.cache(name,tier,(info,abort)=>decode(folder(info),info,abort));
    // Fighters already shown let go of this store before it closes.
    const cancel=()=>{
      if(pages===next){pages=null;actors=null}
      next.dispose();
    };
    signal.addEventListener('abort',cancel,{once:true});
    try{
      // At an opening every fighter appears as soon as it is ready. A change
      // of quality keeps the old pictures until the whole roster has new ones.
      const ready={},opening=!actors;
      const show=()=>{
        const old=pages;
        pages=next;actors=ready;
        next.ahead=Ahead462.store(next.signal,()=>!next.stats().pending&&!zoom444Active());
        old?.dispose();
      };
      await Promise.all(roster.map(async profile=>{
        const role=profile.id,table=tier.cells[role];
        if(!table)return;
        const idle=table[0][0];
        const body=tier.hands?.cells[role];
        const [image,guard]=await Promise.all([next.request(idle[0]).catch(()=>{
          if(!signal.aborted)failures++;
          return null;
        }),
          body&&next.request(body[0][0][0]).catch(()=>null)]);
        if(!image||signal.aborted)return;
        const {move}=cellInfo(idle,image),frames={};
        for(const [clip,keys] of Object.entries(profile.clips))frames[clip]=keys.map(k=>table[k]);
        move.meta.rows.walk=frames.walk.map(()=>move.meta.rows.idle[0]);
        ready[role]={role,profile,frames,move,body:guard?body:null,
          sockets:guard?tier.hands.sockets[role]:null,key:'fitted:'+role,contact:profile.contact,
          act:{meta:{rows:{}},bm:{}}};
        if(opening&&game===S){
          if(actors!==ready)show();
          refresh();
        }
      }));
      if(signal.aborted)return;
      // Keep a working tier across a failed quality switch.
      if(!Object.keys(ready).length||roster.some(f=>actors?.[f.id]&&!ready[f.id])){
        next.dispose();return;
      }
      if(actors!==ready)show();
    }catch(error){
      cancel();throw error;
    }finally{soon.clear();signal.removeEventListener('abort',cancel)}
    if(game===S){
      for(const p of S.players)plan(p,opponent(p));
      scout();
      refresh();
    }
  }
  // Never await a graphics request from a turn, action or save. One failed
  // manifest keeps the working tier or the small current front.
  function sync(extra){
    const name=detail(),current=name==='classic'?null:S;
    if(requested===name&&game===current&&(!extra||attempted.has(extra)))return;
    controller?.abort();
    if(game!==current){
      pages?.dispose();pages=null;actors=null;
    }
    attempted.clear();
    game=current;requested=name;loading=false;
    Wounds480.reset(game);
    if(!game)return;
    const roster=supported.filter(f=>S.players.some(p=>profileFor(p)===f));
    if(!roster.length)return;
    for(const f of roster)attempted.add(f);
    controller=new AbortController();
    const {signal}=controller;
    loading=true;
    load(name,roster,signal).catch(()=>{if(!signal.aborted)failures++})
      .finally(()=>{if(!signal.aborted)loading=false});
  }
  const snap=an100Snap;
  an100Snap=function(){
    sync();
    return snap.apply(this,arguments);
  };
  const settings=applySettings;
  applySettings=function(){
    currentDetail();
    const result=settings.apply(this,arguments);
    sync();
    return result;
  };
  BUS.on('event.start',()=>{if(!HEADLESS&&S&&!S.sim)sync()});

  function want(key,urgent=false){
    // The pinned guard in the right direction covers slow requests. A
    // transient network failure may retry after a cooldown, never per draw.
    if(!pages.get(key))pages.request(key,urgent).catch(()=>{});
  }
  function facing(from,to){
    return face89(face82({r:from.r,c:from.c},to))??0;
  }
  function plan(p,q,destination){
    if(!pages||!an100Motion()||!p||!actorFor(p)||an100Still(p))return;
    if(destination)want(pageFor(p,'walk',facing(p,destination)),true);
    const from=destination||p;
    // Warm Don's thrust when the target is two tiles away. The card's
    // separate throwing range is never used to choose a melee animation.
    const reach=['trident','hasta','sling'].includes(p.wR?.key)?p.wR.r:1;
    if(!q||Math.max(Math.abs(from.r-q.r),Math.abs(from.c-q.c))>reach)return;
    const b=actorFor(q)?.role,forward=facing(from,q),back=facing(q,from);
    want(pageFor(p,'attack',forward));
    if(b&&[q.wR,q.wL].some(w=>w?.shield))want(pageFor(q,'block',back));
    want(pageFor(p,'stance',forward));
    if(b)want(pageFor(q,'stance',back));
  }

  // What the next turns are likely to need, most likely first: the open
  // first steps of the player whose turn it is, the walk toward and the
  // recoil from the nearest opponent for this seat and the next two, and
  // once per fighter the figure without its starting kit, those in reach of
  // a blow first. Compressed files only.
  function scout(){
    if(!pages?.ahead||game!==S||Ahead462.off)return;
    const tier=pages.tier,list=[],now=cur();
    const page=key=>{
      const info=tier.pages[key];
      if(info&&!pages.get(key,false))list.push(asset(folder(info),info.file).href);
    };
    const hands=p=>{
      const f=p&&profileFor(p),actor=f&&actors[f.id];
      if(!actor||!f.cls||actor.body||Wounds480.mask(p))return;
      const dir=f.pack+'/grips1';
      list.push(asset(dir,f.id+'-enhanced.json').href,asset(dir,f.id+'-sockets.json').href,
        asset(dir,'enhanced-'+f.id+'-idle.webp').href);
    };
    const seats=S.players.map((_,i)=>S.players[(S.cur+i)%S.players.length]).filter(p=>p&&p.alive&&!p.exited);
    if(now&&!now.cpu&&actorFor(now))for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
      const r=now.r+dr,c=now.c+dc;
      if((dr||dc)&&HL.get(r*N+c)?.t==='move')page(pageFor(now,'walk',facing(now,{r,c})));
    }
    for(const [i,p] of seats.slice(0,3).entries()){
      const q=opponent(p);
      if(!q)continue;
      if(actorFor(p))page(pageFor(p,'walk',facing(p,q)));
      if(!i||cheb(p,q)<=2){hands(p);if(q.cls)hands(q)}
      if(actorFor(p))page(pageFor(p,'hit',facing(p,q)));
    }
    for(const p of seats)hands(p);
    pages.ahead.wish(list);
  }
  // A CPU fighter thinks before it walks. Decode the likeliest first step
  // meanwhile. A person points first: decode that step or that attack.
  BUS.on('turn.begin',e=>{
    if(!pages||game!==S||HEADLESS||e.sim)return;
    const p=S.players[e.seat],q=p&&actorFor(p)&&opponent(p);
    if(q&&p.cpu&&an100Motion()&&!an100Still(p))want(pageFor(p,'walk',facing(p,q)));
    setTimeout(scout,0);
  });
  BUS.on('phase',e=>{if(e.to==='action'&&pages&&!HEADLESS)setTimeout(scout,60)});
  let resting=0;
  function pointed(t){
    if(!pages||!t||game!==S||S.busy||S.phase!=='action'||!humanTurn()||!an100Motion())return;
    const p=cur(),h=HL.get(t.r*N+t.c);
    if(!h||!actorFor(p)||an100Still(p))return;
    if(h.t==='atk'&&h.target?.ref)plan(p,h.target.ref);
    else if(h.t==='move'){
      const step=reach(p).path(t.r*N+t.c)?.[0],k=typeof step==='number'?step:step?.k;
      if(k!=null)want(pageFor(p,'walk',facing(p,{r:Math.floor(k/N),c:k%N})));
    }
  }
  cv.addEventListener('pointermove',e=>{
    if(!pages||e.pointerType==='touch')return;
    clearTimeout(resting);resting=setTimeout(()=>pointed(hoverTile),70);
  },{passive:true});
  cv.addEventListener('pointerdown',e=>{if(pages)pointed(pick(e))},{passive:true});

  function actorFor(p){
    if(!actors||game!==S||!p?.alive||p.exited||!an100On())return null;
    const shot=playing(p);
    const profile=shot?(p===shot.p?shot.attacker:shot.defender):profileFor(p);
    const actor=profile&&actors[profile.id];
    // A missing auxiliary file must never show an item that has been lost.
    if(!actor)return null;
    if(profile.cls&&Wounds480.mask(p))return actor;
    if(actor.body||stock(p,profile)){
      // A previously inactive variant may have yielded its slot. Never
      // paint a closed bitmap or the wrong kit while that page reloads.
      if(pages.tier.guards){
        const bare=!stock(p,profile);
        const key=(bare?'bare-':'')+actor.role+'-idle';
        const image=pages.get(key,false);
        if(!image){
          if(!actor.restoring){
            const cache=pages;
            actor.restoring=cache.request(key,true).then(img=>{
              if(img&&pages===cache)refresh();
            }).catch(()=>{}).finally(()=>{actor.restoring=null});
          }
          return null;
        }
        if(!bare)actor.move.bm.idle.bm=image;
      }
      return actor;
    }
    if(profile.cls&&!actor.changing&&(!actor.retryAfter||Date.now()>=actor.retryAfter))changeHands(actor,pages);
    return null;
  }

  function playing(p) {
    const shot = shots.get(p);
    return shot && (paintTime ?? an100Now()) < shot.end ? shot : null;
  }

  const source = an100SrcFor;
  an100SrcFor = function(p) {
    if(!HEADLESS&&S&&S!==game&&available&&!S.sim&&eventLive())sync();
    // Supply 311/321's existing fall clock with a condition-specific source.
    // The engine decides life and elimination, even with just one arm left.
    if(p&&!p.alive&&game&&game===S&&an100On()&&Wounds480.mask(p)){
      const ghost=fallenSource(p);
      if(ghost)return ghost;
    }
    const actor=actorFor(p);
    // A kit can arrive after setup, for example via loot. Retry once
    // for each newly eligible profile, never on every failed frame.
    if(actor)return actor;
    if(available&&an100On()){
      const f=profileFor(p);
      if(f){
        if(game&&S===game&&!attempted.has(f)&&S.players.includes(p))sync(f);
        // Skip legacy animation downloads while a current body is on its
        // way. 400's still path below keeps the piece on the board.
        return null;
      }
    }
    return source.apply(this,arguments);
  };

  // The same small pictures used in the menus cover cold and failed
  // openings. A seat marker covers an unreadable image or a hand change:
  // never show a weapon the player no longer holds. No render loop.
  const fronts=new Map();
  function front(file){
    let im=fronts.get(file);
    if(!im){
      im=new Image();im.decoding='async';im.onload=refresh;
      fronts.set(file,im);im.src=assetURL(file);
    }
    return im.complete&&im.naturalWidth?im:null;
  }
  function marker(x,y,who){
    const r=TW*MINI_BASE*.42;
    ctx.fillStyle='#281d15';ctx.strokeStyle=who.color||'#e9bc73';ctx.lineWidth=Math.max(1,r*.16);
    ctx.beginPath();ctx.arc(x,y-r*.64,r,0,2*Math.PI);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffedbc';ctx.font='bold '+Math.max(9,Math.round(r*1.2))+'px serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText((who.name||who.t||'?')[0].toUpperCase(),x,y-r*.64);
    return y-r*1.64;
  }
  const still=st107DrawP;
  st107DrawP=function(sp,x,y,opt){
    const p=AN100.cur,f=available&&an100On()&&profileFor(p);
    if(!f)return still.apply(this,arguments);
    if(AN100.m){x=AN100.m.x;y=AN100.m.y}
    const im=!Wounds480.mask(p)&&stock(p,f)&&front(f.cls?st107Mini(f.cls):'menu452_duel.webp');
    ctx.save();
    try{
      if(opt?.dim)ctx.globalAlpha*=opt.dim;
      if(opt?.filter)ctx.filter=opt.filter;
      if(!im)return marker(x,y,p);
      const s=TW*MINI_BASE/120,dx=x-76*s,dy=y-165*s;
      const outline=Foot437.front(f.cls||f.id);
      Foot437.ground(x,y-13*s,TW*MINI_BASE,!opt?.filter&&p.color,outline);
      const from=f.id==='cassius'?152:0,cut=Foot437.cell(im,outline,from,0,152,204,76,165,.75);
      if(!cut)Foot437.clip(outline,x,y,140.97*s/187.96);
      ctx.drawImage(cut||im,cut?0:from,0,152,204,dx,dy,152*s,204*s);
      return dy+10*s;
    }finally{ctx.restore();Foot437.aim.cut=null}
  };

  // Sample both pieces on the same clock even when the board takes a
  // while to paint. Keep the normal ticker, including its hidden-tab stop.
  const layers = drawLayers93;
  drawLayers93 = function() {
    if(!actors||game!==S)return layers.apply(this,arguments);
    const prev = paintTime;
    paintTime = an100Now();
    try { return layers.apply(this, arguments); }
    finally { paintTime = prev; }
  };

  const {Hasta,Sling,bladeTracks,hastaGrips,slingGrips}=CastGear460;
  // Project the tip of the blade at the actual pose and facing. Offsets are
  // relative to the base in tile widths. The tracks (460) are in millimetres.
  const bladeViews=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
  // One existing attack cell holds Cato's shorter stroke against a raised
  // shield. Read that same cell for both the picture and its point of light.
  // Keep the combat clock, contact index and changed-gear sockets intact.
  function strikeCell(src,P,changed,i){
    if(src.role!=='cato'||changed||P.name!=='attack')return i;
    if(i===8)return 9;
    return P.outcome==='block'&&(i===6||i===7)?8:i;
  }
  function bladePoint(track,src,changed,key,face,grip=false){
    if(changed){
      // Use 446's final basis, including its edge-on thickness correction.
      return Hand446.tip(src.sockets?.[key],face,src.role,track.weapon,grip?[0,0]:track.local);
    }
    const [a,b]=bladeViews[face],points=track.points;
    const v=grip?track.grips[key]:(face%2===0&&points['d'+key])||points[key];
    if(!v)return null;
    const [X,Y,Z]=v,k=26/(1850*25.4);
    return {x:k*(a*X+b*Z),y:k*((a*Z-b*X)*.5-(Y+3200*1.85/32.5)*Math.sqrt(.75))};
  }
  function bladeTrail(p,src,P,changed,face,x,y){
    const shot=playing(p),track=shot?.blade;
    if(!track||track.weapon==='hasta'||shot.p!==p||track.weapon!==p.wR?.key||SETTINGS.fx===false||
        !an100Motion()||an100Still(p))return;
    const i=P.i,contact=src.contact,cut=track.weapon==='sica'||track.weapon==='rudis';
    // Only the forward stroke leaves light. The point stops at the held
    // contact key and the residual light disappears before the wrist returns.
    if(i<contact-2||i>contact+(cut?1:0))return;
    const at=(index,grip)=>bladePoint(track,src,changed,src.profile.clips.attack[strikeCell(src,P,changed,index)],face,grip);
    const head=at(i);
    if(!head)return;
    const now=paintTime??an100Now();
    const fade=i<contact?(i===contact-2 ? .58 : 1):i===contact?
      1-.63*Math.max(0,Math.min(1,(now-shot.impact)/shot.hold)):.18;
    let tx,ty,cx,cy;
    if(cut){
      // Taper the tail through previous rig points, shortening at contact.
      const mid=at(i-1),old=at(i-2);
      if(!mid||!old)return;
      const dx=mid.x-head.x,dy=mid.y-head.y;
      const d=Math.hypot(dx,dy),max=i<contact ? .43 : .29;
      const reach=Math.min(1,max/Math.max(.0001,d));
      const between=Math.hypot(old.x-mid.x,old.y-mid.y);
      const back=i===contact-2?0:Math.max(0,Math.min(.63,(max-d)/Math.max(.0001,between)));
      const mx=dx*reach,my=dy*reach;
      tx=mx+(old.x-mid.x)*back;ty=my+(old.y-mid.y)*back;
      cx=back?mx:tx*.5;cy=back?my:ty*.5;
    }else{
      // The pugio thrusts. The light lies along the actual short blade,
      // even as the fist pitches forward or the tip moves behind a shield.
      const grip=at(i,true);
      if(!grip)return;
      tx=(grip.x-head.x)*.71;ty=(grip.y-head.y)*.71;
      cx=tx*.5;cy=ty*.5;
    }
    const length=Math.hypot(tx,ty);
    const radius=(cut ? .012 : .009)*Math.min(1,Math.max(.45,length/.15));
    const tipX=x+TW*head.x,tipY=y+TW*head.y;
    ctx.save();
    try{
      ctx.translate(tipX,tipY);
      ctx.scale(TW,TW);
      // A soft outer band and a fine ivory edge share one centreline.
      // No new canvas, bitmap, request or animation clock.
      ctx.globalCompositeOperation='lighter';
      if(length>.002){
        const nx=-ty/length,ny=tx/length;
        const band=(r,colour,alpha)=>{
          ctx.globalAlpha=alpha*fade;
          ctx.fillStyle=colour;
          ctx.beginPath();ctx.moveTo(tx,ty);
          ctx.quadraticCurveTo(cx+nx*r,cy+ny*r,nx*r*.45,ny*r*.45);
          ctx.lineTo(-nx*r*.45,-ny*r*.45);
          ctx.quadraticCurveTo(cx-nx*r,cy-ny*r,tx,ty);
          ctx.fill();
        };
        band(radius*3.6,'#ff912e',.15);
        band(radius*1.7,'#ffbc55',.38);
        band(radius*.85,'#fff9d8',.82);
      }
      ctx.globalAlpha=.88*fade;
      ctx.fillStyle='#fff4cf';
      ctx.beginPath();ctx.arc(0,0,radius*.8,0,Math.PI*2);ctx.fill();
    }finally{ctx.restore()}
    if(AN100.trace)AN100.trace.push({id:p.id,vfx:shot.bladeRow,t:Math.round(now),
      tip:[tipX,tipY],base:[x,y],unit:TW,face,i,changed:!!changed});
  }

  // Native intent, animation time, facing and projectiles
  // are untouched. A missing page uses the same resting grip as the image.
  function readyHasta(p,socket,face,key,clip){
    let delta;
    if(clip==='attack'&&key){
      const q=playing(p)?.q;
      if(q){
        const a=center(p.r,p.c),b=center(q.r,q.c);
        delta={x:(b.x-a.x)/TW,y:(b.y-a.y)/TW};
      }
    }
    if(!socket){
      const m=hastaGrips[key];
      socket={R:[0,0,0,m[0],m[1],m[2],0,0,0,m[3],m[4],m[5]]};
    }
    return Hasta.pose(socket,face,key,2,delta);
  }
  function drawHasta(spear,x,y,opt,front){
    ctx.save();
    try{
      if(opt?.dim)ctx.globalAlpha=opt.dim;
      if(opt?.filter)ctx.filter=opt.filter;
      Hasta.paint(ctx,spear,x,y,TW,front);
    }finally{ctx.restore()}
  }
  function hastaLight(p,src,P,changed,face,x,y,spear){
    const shot=playing(p),i=P.i;
    if(shot?.p!==p||shot.blade?.weapon!=='hasta'||SETTINGS.fx===false||
      !an100Motion()||an100Still(p)||i<src.contact-2||i>src.contact)return;
    const now=paintTime??an100Now(),hold=i===src.contact;
    const fade=hold?1-.75*Math.min(1,Math.max(0,(now-shot.impact)/shot.hold)):i===src.contact-1?.93:.49;
    const {tip,grip,butt}=spear,tx=x+TW*tip.x,ty=y+TW*tip.y;
    const dx=grip.x-tip.x,dy=grip.y-tip.y;
    const tail=Math.min(Math.hypot(dx,dy)*.84,spear.scale*(hold?.36:.64));
    ctx.save();
    try{
      ctx.translate(tx,ty);
      ctx.rotate(Math.atan2(dy,dx));
      ctx.scale(TW,TW);
      ctx.globalCompositeOperation='lighter';
      const band=(r,alpha,color)=>{
        ctx.globalAlpha=alpha*fade;ctx.fillStyle=color;
        ctx.beginPath();ctx.moveTo(tail,0);
        ctx.quadraticCurveTo(0,-r*1.5,0,0);ctx.quadraticCurveTo(0,r*1.5,tail,0);
        ctx.fill();
        ctx.beginPath();ctx.arc(0,0,r*(hold?1:.58),0,2*Math.PI);ctx.fill();
      };
      band(.052,.16,'#ff8523');band(.024,.44,'#ffb442');band(.009,1,'#fffbdf');
    }finally{ctx.restore()}
    if(AN100.trace)AN100.trace.push({id:p.id,vfx:shot.bladeRow,t:Math.round(now),
      tip:[tx,ty],base:[x,y],unit:TW,face,i,changed:!!changed,
      grip:[x+TW*grip.x,y+TW*grip.y],butt:[x+TW*butt.x,y+TW*butt.y]});
  }
  // A real attack can wait at a card prompt. Consume its generic red line
  // even if the pose has since ended. The next attack from the same piece
  // always clears the marker, including a throw at that very same target.
  const pendingHasta=new WeakMap(),lineBeforeHasta=fxLine;
  fxLine=function(from,to,color){
    const q=pendingHasta.get(from);
    if(q&&q===to&&color==='#ff6a55'){
      pendingHasta.delete(from);
      return;
    }
    return lineBeforeHasta.apply(this,arguments);
  };
  function hastaCell(p,src,P){
    if(src.role!=='trajan'||P.name!=='attack'||p?.wR?.key!=='hasta')return P.i;
    const q=playing(p)?.q;
    if(q&&Math.max(Math.abs(q.r-p.r),Math.abs(q.c-p.c))===1){
      // Short jab. Hold the set a beat longer, then recover on the same
      // side. Both the body and its socket follow the selected cell.
      return [0,1,2,3,3,4,7,7,4,11,11,12,12,13,14][P.i];
    }
    return P.i===7?6:P.i;
  }

  // Own a single real projectile
  // for this attack, from loading through the last trace of the impact.
  // The fighter, projectile and flash read the same drawLayers93 clock.
  const slingPending=new WeakMap(),slingFeedback=new WeakMap();
  const slingKeys=[0,42,45,47,49,51,52,53,54,56,59,61,63,66,0];
  function armSling(p,src,target,actor,row){
    slingPending.delete(p);
    if(actor?.role!=='damnatio'||row!=='attack'||src?.arm!=='R'||src.thr||
       src.w?.key!=='sling'||p.wR?.key!=='sling'||src.w.ammoLeft<=0||
       !target?.ref||target.kind==='pot'||target.kind==='ship'||!an100Motion()||an100Still(p))return false;
    const q=target.ref,dist=cheb(p,q);
    if(!(dist>=1&&dist<=src.w.r))return false;
    const start=an100Now(),speed=SPEED==='fast'?.54:SPEED==='normal'?.82:1;
    const release=start+400*speed,flight=(260+70*dist)*speed,impact=release+flight;
    const end=impact+440*speed;
    const shot={sling:true,p,q,attacker:actor.profile,defender:actorFor(q)?.profile,
      start,release,flight,impact,end,speed,hold:0,outcome:'pending',game:S,
      from:{r:p.r,c:p.c},to:{r:q.r,c:q.c},height:target.kind==='npc'?.45:.64};
    const before=PROJ.length;
    projectile('stone',()=>scr(shot.from,.62),()=>scr(shot.to,shot.height),{arc:.5,dur:end-start});
    if(PROJ.length!==before+1)return false;
    PROJ[before].sling437=shot;
    plan(p,q);
    if(shot.defender)want(pageFor(q,'hit',facing(q,p)));
    shots.set(p,shot);
    if(shot.defender)shots.set(q,shot);
    motion.delete(q);motion.delete(p);
    slingPending.set(p,shot);
    an100Kick(true);
    return true;
  }
  function ownsSling(p,src,t){
    const h=slingPending.get(p);
    return !!h&&h.game===S&&h.q===t?.ref&&src.w?.key==='sling'&&src.arm==='R'&&!src.thr;
  }
  function slingIndex(shot,now){
    const ms=(now-shot.start)/shot.speed;
    if(ms<374)return Math.max(0,Math.floor(6*ms/374));
    if(ms<452)return 6;
    return Math.min(14,7+Math.floor((ms-452)/69));
  }
  function slingPose(shot,p,src,now){
    if(p===shot.p){
      const i=slingIndex(shot,now);
      return {set:'move',name:i===14?'idle':'attack',i:i===14?0:i,flash:0,next:0,outcome:shot.outcome};
    }
    const elapsed=(now-shot.impact)/shot.speed;
    const block=shot.raised&&(shot.outcome==='block'||elapsed<0);
    const name=block?'block':elapsed>=0&&shot.outcome==='hit'?'hit':'idle';
    const i=block?Math.min(14,Math.max(0,Math.floor(6+elapsed/48))):
      name==='hit'?Math.min(src.frames.hit.length-1,Math.floor(elapsed*src.frames.hit.length/440)):0;
    return {set:'move',name,i,flash:elapsed<0||name==='idle'?0:.35*Math.max(0,1-elapsed/AN100.flashMs),next:0,outcome:shot.outcome};
  }
  function slingGrip(key){
    const v=slingGrips[key];
    return {R:[0,0,0,0,0,0,0,0,0,...v]};
  }
  function slingCell(p,socket,key,face,x,y,changed){
    const h=playing(p),shot=h?.sling&&h.p===p?h:null;
    const now=paintTime??an100Now();
    const owned=shot&&now<shot.impact+280*shot.speed;
    const opening=shot?Math.max(0,Math.min(1,(now-shot.release)/(52*shot.speed))):0;
    const art=Sling.pose(socket||slingGrip(key),face,key,!owned&&p.wR.ammoLeft!==0,opening);
    if(shot){
      shot.art={art,x,y,face,changed:!!changed,now,unit:TW,key};
    }
    return art;
  }
  function slingPaint(art,x,y,opt,front){
    ctx.save();
    try{
      if(opt?.dim)ctx.globalAlpha=opt.dim;
      if(opt?.filter)ctx.filter=opt.filter;
      Sling.paint(ctx,art,x,y,TW,front);
    }finally{ctx.restore()}
  }
  // The rules call fxLine once the roll is in. Keep the result intact.
  // Delay only the matching attack feedback until the visible arrival.
  const beforeSlingLine=fxLine,beforeSlingFx=fx;
  fxLine=function(from,to,color){
    slingFeedback.delete(to);
    const h=slingPending.get(from);
    if(h&&h.q===to&&h.game===S&&color==='#ff6a55'){
      slingPending.delete(from);
      slingFeedback.set(to,h);
      return;
    }
    return beforeSlingLine.apply(this,arguments);
  };
  // 277 converts floating damage and misses into its own readout queue.
  // Keep its per-target stacking, but don't let a word beat the stone.
  const beforeSlingReadout=h100Add;
  h100Add=function(key){
    const item=beforeSlingReadout.apply(this,arguments);
    const h=slingFeedback.get(key);
    if(item&&h&&h.game===S)item.t0=Math.max(item.t0,h.impact);
    return item;
  };
  fx=function(r,c,text){
    const n=FX.length,m=HITFX.length;
    const result=beforeSlingFx.apply(this,arguments);
    if((n!==FX.length||m!==HITFX.length)&&S&&game===S&&actors&&
        (m!==HITFX.length||arguments[3]==='#9fd3ff'||arguments[3]==='#b8b0a4')){
      const q=S.players.find(p=>p.r===r&&p.c===c&&slingFeedback.has(p))||
        S.npcs?.find(p=>p.r===r&&p.c===c&&slingFeedback.has(p));
      const h=q&&slingFeedback.get(q);
      if(h&&h.game===S&&h.impact>an100Now()&&!String(text).startsWith('+')){
        const shift=h.impact-an100Now();
        for(let i=n;i<FX.length;i++)FX[i].t0+=shift;
        for(let i=m;i<HITFX.length;i++){
          if(HITFX[i].kind!=='hit')continue;
          HITFX[i].t0=h.impact;HITFX[i].slingHeight=h.height;
        }
      }
    }
    return result;
  };
  function paintStone(h){
    const now=paintTime??an100Now(),age=(now-h.impact)/h.speed;
    if(S!==h.game||age>=280||!an100Motion()||an100Still(h.p))return false;
    const frame=h.art?.now===now?h.art:null;
    const face=frame?.face??facing(h.from,h.to),i=slingIndex(h,now);
    const a=center(h.from.r,h.from.c),b=center(h.to.r,h.to.c);
    const key=frame?.key??slingKeys[i],art=frame?.art??Sling.pose(slingGrip(key),face,key);
    const x=frame?.x??a.x,y=frame?.y??a.y;
    const look=Wounds480.build(h.p,h.attacker),sx0=look?.width||1,sy0=look?.height||1;
    const project=pt=>[x+TW*pt.x*sx0,a.y+(y-a.y+TW*pt.y)*sy0];
    const pouch=project(art.pouch),grip=project(art.grip);
    // Reproject the exact release mount on every draw. Camera zoom and
    // rotation never leave the stone in stale screen coordinates.
    const launch=Sling.pose(slingGrip(52),face,52);
    if(now<=h.release)h.cold=!!frame&&+key===0&&i>=5;
    const release=h.cold?Sling.pose(slingGrip(0),face,0):launch;
    if(frame&&now<=h.release)h.launchOffset=(frame.y-a.y)/TW;
    const origin=[a.x+TW*release.pouch.x*sx0,a.y+TW*(release.pouch.y+(h.launchOffset||0))*sy0];
    const target=[b.x,b.y-TW*h.height];
    const t=Math.max(0,Math.min(1,(now-h.release)/h.flight));
    const arc=Math.min(.44,.12+cheb(h.from,h.to)*.065);
    const at=u=>[origin[0]+(target[0]-origin[0])*u,
      origin[1]+(target[1]-origin[1])*u-4*arc*TW*u*(1-u)];
    const phase=now<h.release?'windup':now===h.release?'release':age<0?'flight':age<90?'impact':'spent';
    const stone=now<=h.release?pouch:at(t);
    const lit=phase!=='windup'&&phase!=='spent';
    const [sx,sy]=stone;
    ctx.save();
    try{
      if(phase==='flight'){
        const ground=(a.y+release.ground*TW)*(1-t)+b.y*t;
        ctx.fillStyle='rgba(40,19,10,.29)';
        ctx.beginPath();ctx.ellipse(sx,ground,TW*.042,TW*.017,0,0,Math.PI*2);ctx.fill();
        const span=Math.min(t,.33*TW/Math.max(.01,Math.hypot(target[0]-origin[0],target[1]-origin[1])));
        ctx.lineCap='round';
        for(let j=5;j>=1;j--){
          const tail=at(t-span*j/5),head=at(t-span*(j-1)/5);
          ctx.strokeStyle='rgba(112,51,18,'+(.09*(6-j))+')';ctx.lineWidth=TW*.008*(6-j);
          ctx.beginPath();ctx.moveTo(...tail);ctx.lineTo(...head);ctx.stroke();
          ctx.strokeStyle='rgba(255,236,170,'+(.18*(6-j))+')';ctx.lineWidth=TW*.004*(6-j);ctx.stroke();
        }
      }
      if(age>0)ctx.globalAlpha=Math.max(0,1-age/280);
      Sling.rock(ctx,sx,sy,TW);
      if(lit){
        ctx.globalCompositeOperation='lighter';
        ctx.globalAlpha=phase==='flight'?.24:.68;
        ctx.fillStyle='#ffe2a0';
        ctx.beginPath();ctx.arc(sx,sy,TW*.012,0,2*Math.PI);ctx.fill();
        const burst=phase==='impact'&&h.outcome!=='miss';
        ctx.globalAlpha=burst?.9:phase==='release'?.7:.26;
        ctx.lineWidth=TW*.009;ctx.strokeStyle='#ffba54';
        ctx.beginPath();ctx.arc(sx,sy,TW*(.048+(burst?age*.00072:0)),0,Math.PI*2);ctx.stroke();
        if(burst)for(let j=0;j<7;j++){
          const a=j*2*Math.PI/7+.4,dx=Math.cos(a)*TW,dy=Math.sin(a)*TW;
          const r=.062+.001*age;
          ctx.beginPath();ctx.moveTo(sx+r*dx,sy+r*dy);
          ctx.lineTo(sx+(r+.055)*dx,sy+(r+.055)*dy);ctx.stroke();
        }
      }
    }finally{ctx.restore()}
    if(AN100.trace)AN100.trace.push({id:h.p.id,vfx:'sling',phase,stone,pouch,grip,origin,target,fx:lit?stone:null,
      base:[x,y],face,unit:TW,i,changed:!!frame?.changed});
    return true;
  }

  const slash = an100Slash;
  an100Slash = function(p, row, src, target) {
    pendingHasta.delete(p);
    const actor = actorFor(p);
    const q = target?.ref;
    if(armSling(p,src,target,actor,row))return;
    if (!actor || !q || !an100Motion() || an100Still(p) ||
        src?.thr || !src?.w || (src.arm==='L'&&!(actor.profile.cls&&(Wounds480.mask(p)&2))) ||
        !/^(slash|sweep|thrust|attack)$/.test(row))
      return slash.apply(this, arguments);

    plan(p,q);
    const start = an100Now();
    const duration = SPEED === 'fast' ? 480 : SPEED === 'normal' ? 760 : 900;
    // Give the point of contact enough time to read before recoil.
    const hold = duration * .13;
    // Both pieces meet on the same contact beat.
    const impact = start + (duration-hold)/2;
    const shot = {p,q,attacker:actor.profile,defender:actorFor(q)?.profile,start,impact,hold,end:start+duration,outcome:'pending'};
    const track=src.arm==='L'?null:bladeTracks[actor.role];
    if(track && track.weapon===src.w.key && track.weapon===p.wR?.key && row!=='attack'){
      // A recognized attack owns this effect, including when FX are off.
      // Never queue an independent tile arc over a fallback or the trail.
      shot.bladeRow=row;
      if(SETTINGS.fx!==false){
        shot.blade=track;
        AN100.stats.vfx=(AN100.stats.vfx||0)+1;
      }
    }
    shots.set(p,shot);
    if(shot.blade?.weapon==='hasta')pendingHasta.set(p,q);
    if(shot.defender)shots.set(q,shot);
    motion.delete(q);
    motion.set(p,{name:'stance',start:shot.end,duration:duration*actor.profile.recovery.attack});
    an100Kick(true);
    if(!shot.bladeRow)return slash.apply(this, arguments);
  };

  // Keep the shield object itself. On its final use the engine removes
  // it from the hand. Armor can soak the entire blow without a block.
  const defenses=new WeakMap(),damage=hurt;
  hurt=function(victim,loc,amount,source){
    if(actors&&game===S&&victim&&actorFor(victim)){
      const shot=shots.get(victim);
      const shields=[victim.wL,victim.wR].filter(w=>w?.shield).map(w=>[w,w.usesLeft]);
      defenses.set(victim,{shields,
        shot:shot?.p===source?.p&&shot?.q===victim&&shot?.outcome==='pending'?shot:null});
    }
    return damage.apply(this,arguments);
  };
  BUS.on('hit', e => {
    if (!e || e.sim || !actors || game!==S) return;
    const q=an100P(e.target),defense=defenses.get(q);
    if(!defense)return;
    defenses.delete(q);
    const {shields,shot}=defense;
    const shield=shields.find(([w,n])=>w.usesLeft<n)?.[0],raised=!!shield;
    const outcome=e.amount<=0?'miss':raised&&shield.absorb>=e.amount?'block':'hit';
    // Also disambiguate a glancing hit from a real shield block when
    // the attacker uses the original renderer (including an NPC).
    const st=an100St(q);
    if(st.act==='block'&&!raised)st.act='hit';
    if(!shot||shots.get(q)!==shot||shots.get(shot.p)!==shot||an100P(e.by)!==shot.p)return;
    shot.raised=raised;
    shot.outcome=outcome;
    // A shield or card prompt can outlast the original swing. Resume
    // just before contact on the two pieces' common animation clock.
    const now=an100Now(),duration=shot.end-shot.start;
    if(!shot.sling&&now>shot.impact){
      const shift=now-shot.impact+duration*.12;
      shot.start+=shift;shot.impact+=shift;shot.end+=shift;
      motion.set(shot.p,{name:'stance',start:shot.end,duration:duration*shot.attacker.recovery.attack});
    }
    if (outcome!=='miss' && shot.defender) {
      motion.set(q,{name:'stance',start:shot.end,duration:duration*shot.defender.recovery[outcome]});
    }
    an100Kick(true);
  });

  function opponent(p) {
    const shot=playing(p);
    if(shot)return shot.p===p?shot.q:shot.p;
    if(game!==S||!p)return null;
    let near=null, best=Infinity;
    for(const list of [S.players,S.npcs||[]])for(const other of list){
      if(other===p||!other.alive||other.exited||p.team&&p.team===other.team)continue;
      const distance=Math.max(Math.abs(other.r-p.r),Math.abs(other.c-p.c));
      if(distance<best){near=other;best=distance}
    }
    return near;
  }
  function opponentFace(p) {
    const q=opponent(p);
    return q?facing(p,q):null;
  }

  // A slow paint or pickup can leave a gap between tiles longer than
  // one glide. Track the path so a gap cannot trigger a second push-off
  // or plant the feet before the last step. Preserve the native promise.
  const paths = new WeakMap(), move = movePlayer;
  movePlayer = function(p,path) {
    if (!path?.length || !actorFor(p) || !an100Motion() || an100Still(p))
      return move.apply(this,arguments);
    const key = step => typeof step==='number' ? step : step.k;
    const route = {first:key(path[0]),last:key(path[path.length-1]),tiles:path.map(key)};
    // Warm the actual travel direction for manual commands as well.
    const first={r:Math.floor(route.first/N),c:route.first%N};
    want(pageFor(p,'walk',facing(p,first)),true);
    paths.set(p,route);
    const finish = () => {
      if (paths.get(p)!==route) return;
      paths.delete(p);
      plan(p,opponent(p));
      an100Kick(true);
    };
    try {
      // A breath before the first step beats sliding in the resting pose.
      // Only while its page decodes, never longer than the cap, and never
      // in an Online match, whose clocks run elsewhere.
      const key=pageFor(p,'walk',facing(p,first)),state=S,args=arguments;
      const result=Wounds480.mask(p)||pages.get(key,false)||S.onl||ONL.live ? move.apply(this,args) :
        Promise.race([pages.request(key,true).catch(()=>{}),new Promise(r=>setTimeout(r,SPEED==='fast'?60:150))])
          .then(()=>S===state&&p.alive ? move.apply(this,args) : undefined);
      Promise.resolve(result).then(finish,finish);
      return result;
    } catch (err) {
      finish();
      throw err;
    }
  };

  function transition(p,src,current,now) {
    const route=paths.get(p),tile=p.r*N+p.c;
    if (current.name==='walk') {
      // Use the end of the latest glide, not a timer per tile. Subsequent
      // steps replace this record before the boots can settle mid-route.
      const st=an100St(p);
      const last=motion.get(p);
      // The turn promise can resolve just before the final glide ends.
      const path=route || (last?.glide===st.gt0 && last.path);
      const first=path?.first===tile;
      const progress=Math.max(0,Math.min(1,(now-st.gt0)/st.gd));
      const launch=first && st.gd>=140;
      // End on the boot that starts the planted turn. On an odd-length
      // route fit one more, shorter step across the same glide times.
      if(path && path.tiles.length%2){
        const step=path.tiles.indexOf(tile),n=path.tiles.length;
        const part=launch ? Math.max(0,(progress-.42)/.58) : progress;
        const len=src.frames.walk.length;
        if(step!==-1){
          const frames=len*Math.ceil(n/2);
          const index=Math.min(frames-1,Math.floor((step+part)*frames/n));
          current={...current,i:index%len};
        }
      }
      motion.set(p,{name:'land',start:st.gt0+st.gd,duration:st.gd*1.42,i:current.i,glide:st.gt0,path});
      // Fold a human command's push-off into the first glide.
      if(launch && progress<.42)
        return {set:'move',name:'launch',i:1+Math.floor(progress/.42*(src.frames.launch.length-1)),moving:true,next:0};
      return current;
    }
    const m=motion.get(p);
    if (!m || current.name!=='idle') return current;
    // The native clock can finish a glide during a slow paint. Hold the
    // walking pose until our shared frame clock catches up or the path ends.
    if (m.name==='land' && (now<m.start || (route && route.last!==tile)))
      return {set:'move',name:'walk',i:m.i,next:now<m.start ? 0 : Infinity};
    if (now<m.start) return current;
    const t=(now-m.start)/m.duration;
    if (t>=1) {
      motion.delete(p);
      return current;
    }
    if (m.name==='land') {
      // The 45° lead-foot pivot is in the geometry. Other angles use
      // the straight braking clip before adopting the target facing.
      const last=drawn.get(p);
      m.from=last?.face;
      m.to=opponentFace(p) ?? m.from;
      m.name=(m.to-m.from+8)%8===1?'plant':'stop';
    }
    const row=src.frames[m.name],i=Math.min(row.length-1,Math.floor(t*row.length));
    const face=i===row.length-1 ? m.to : m.from;
    return {set:'move',name:m.name,i,face,next:0};
  }

  const pose = an100Pose;
  an100Pose = function(p, src) {
    if (!src.frames || !an100Motion() || an100Still(p)) {
      motion.delete(p);
      return pose.apply(this, arguments);
    }
    // Hits from beasts, arrows or a classic opponent use the engine's
    // action clock. The shield only rises after real absorption.
    const now = paintTime ?? an100Now(),shot=playing(p);
    if(!shot){
      const st=an100St(p),name=st.act==='block'?'block':st.act==='hit'||st.act==='sever'?'hit':null;
      const elapsed=now-st.t0;
      if(name&&elapsed>=0&&elapsed<420){
        const row=src.frames[name],i=Math.min(row.length-1,Math.floor(elapsed*row.length/420));
        return {set:'move',name,i,next:0};
      }
    }
    if (!shot) return transition(p,src,pose.apply(this,arguments),now);
    if(shot.sling)return slingPose(shot,p,src,now);
    const {start,impact,hold,end,outcome} = shot;
    const defender = p === shot.q;
    // On a partial block hold the raised shield through the first beat
    // before the head and torso recoil. Avoid inserting idle at contact.
    const guarding=outcome==='block'||
      (shot.raised&&outcome==='hit'&&now<impact+(end-impact)/src.frames.hit.length);
    const name = !defender ? 'attack' : guarding ? 'block' :
      outcome === 'hit' && now >= impact ? 'hit' : 'idle';
    const n = src.frames[name].length, c = src.contact;
    let i = 0;
    if (name === 'hit') i = Math.floor(n*(now-impact)/(end-impact));
    else if (name !== 'idle') {
      if (now < impact) i = Math.floor(c*(now-start)/(impact-start));
      else if (now < impact+hold) i = c;
      else i = c+1 + Math.floor((n-c-1)*(now-impact-hold)/(end-impact-hold));
    }
    const flash = defender && name !== 'idle' && now >= impact ?
      .35*Math.max(0,1-(now-impact)/AN100.flashMs) : 0;
    return {set:'move',name,i:Math.max(0,Math.min(n-1,i)),next:0,flash,outcome};
  };

  // Trajan's own spear and Damnatio's own sling are drawn by 460, in their
  // starting kit and with changed hands. Never add 446's generic one.
  const liveGear=(src,p)=>src.role==='trajan'&&p.wR?.key==='hasta'||src.role==='damnatio'&&p.wR?.key==='sling';
  function gear(src,p,socket,face,x,y,opt,front,mask=0){
    ctx.save();
    try{
      if(opt?.dim)ctx.globalAlpha=opt.dim;
      if(opt?.filter)ctx.filter=opt.filter;
      if(!(mask&2)&&p.wR&&!liveGear(src,p))Hand446.paint(ctx,socket,face,p.wR.key,'R',src.role,x,y,TW,front);
      if(!(mask&1)&&p.wL)Hand446.paint(ctx,socket,face,p.wL.key,'L',src.role,x,y,TW,front);
    }finally{ctx.restore()}
  }
  const fallen=new WeakMap();
  function fallenSource(p){
    const profile=profileFor(p,true),mask=Wounds480.mask(p);
    if(!profile?.cls||!mask||!game||game!==S)return null;
    const old=fallen.get(p);
    if(old&&old.mask===mask)return old;
    const src={victim:p,mask,profile,role:profile.id,cls:profile.cls,limb:'condition',
      key:'fall:'+profile.id+':'+mask,move:{meta:{rows:{idle:[0]}},bm:{idle:true}},
      act:{meta:{rows:{fall:[0,1,2,3]}},bm:{fall:true}}};
    fallen.set(p,src);
    return src;
  }
  // A resumed match or a reduced-motion fall has no retained 311 ghost.
  // Reuse the real pile, facing, cleanup and removal logic in 404.
  const pile=cv107Glad;
  cv107Glad=function(pl,m,sp){
    if(game&&game===S&&CV107.contour&&pl.sev&&an100On()){
      const p=S.players.find(v=>v.id===pl.owner);
      if(p&&!p.alive&&Wounds480.mask(p)){
        const src=fallenSource(p);
        if(src){
          const gf=CV107.gface.get(pl.owner),face=gf?.S===S?gf.face:0;
          an100Cell(src,{name:'fall',i:3},face,m.x,m.y,null);
          return true;
        }
      }
    }
    return pile.apply(this,arguments);
  };
  function injured(p,src,P,face,x,y,opt,mask){
    const dead=!!src.victim;
    if(!dead)Foot437.ground(x,y-TW*16/187.96,TW*MINI_BASE,!opt?.filter&&p.color);
    const frame=Wounds480.frame(p,src.profile,mask,P,hastaCell(p,src,P),face);
    if(!frame){
      // No stale, fully equipped stand-in during a download.
      if(dead){cv107Disc(x,y,TW*.32,TW*.12);return y}
      ctx.save();try{return marker(x,y,p)}finally{ctx.restore()}
    }
    const {image,key,unit,ax,ay,hop,socket,dy,blood}=frame;
    const scale=TW/unit,base=y-TW*(.08739+hop);
    const dx=x-ax*scale,top=base-ay*scale,w=image.width,h=image.height;
    const hands=y-TW*(hop+dy*.8*32.5/(1.85*25.4)*Math.sqrt(.75));
    const armed=!dead&&socket&&!(mask&2);
    const spear=armed&&src.role==='trajan'&&p.wR?.key==='hasta'&&readyHasta(p,socket,face,key,P.name);
    const sling=armed&&src.role==='damnatio'&&p.wR?.key==='sling'&&slingCell(p,socket,key,face,x,hands,true);
    if(spear)drawHasta(spear,x,hands,opt,false);
    if(sling)slingPaint(sling,x,hands,opt,false);
    if(socket&&!dead)gear(src,p,socket,face,x,hands,opt,false,mask);
    ctx.save();
    try{
      if(opt?.dim)ctx.globalAlpha=opt.dim;
      if(opt?.filter)ctx.filter=opt.filter;
      ctx.drawImage(image,0,0,w,h,dx,top,w*scale,h*scale);
      const flash=P.flash??opt?.flash;
      if(flash){ctx.globalAlpha=flash;ctx.globalCompositeOperation='lighter';ctx.drawImage(image,0,0,w,h,dx,top,w*scale,h*scale)}
    }finally{ctx.restore();Foot437.aim.cut=null}
    if(spear){
      drawHasta(spear,x,hands,opt,true);
      if(P.name==='attack')hastaLight(p,src,P,true,face,x,hands,spear);
    }
    if(sling)slingPaint(sling,x,hands,opt,true);
    if(socket&&!dead)gear(src,p,socket,face,x,hands,opt,true,mask);
    if(armed&&P.name==='attack')bladeTrail(p,{...src,sockets:frame.sockets},P,true,face,x,hands);
    AN100.stats.cells++;draws++;
    drawn.set(p,{role:src.role,changed:true,name:P.name,i:P.i,key,face,mask,blood,contact:src.contact,
      outcome:P.outcome,t:paintTime??an100Now()});
    return top+h*scale*.05;
  }

  const cell = an100Cell;
  an100Cell = function(src,P,face,x,y,opt) {
    if(!src.frames&&!src.victim)return cell.apply(this,arguments);
    const p=src.victim||AN100.cur,look=p&&Wounds480.build(p,src.profile);
    if(!look)return paintFigure(p,src,P,face,x,y,opt);
    ctx.save();
    try{
      Wounds480.scale(look,x,y);
      const top=paintFigure(p,src,P,face,x,y,opt);
      return top==null?top:y+(top-y)*look.height;
    }finally{ctx.restore()}
  };
  function paintFigure(p,src,P,face,x,y,opt){
    // Walk along the native path. On planting the feet, turn toward the
    // opponent in board space. face82 writes only to this temporary point.
    if (!src.victim&&P.name !== 'walk' && !P.moving) face = P.face ?? opponentFace(p) ?? face;
    const lost=src.mask||Wounds480.mask(p);
    if(lost&&src.profile.cls)return injured(p,src,P,face||0,x,y,opt,lost);
    const changed=p&&src.body&&!stock(p,src.profile);
    const at=hastaCell(p,src,P);
    const key=src.profile.clips[P.name]?.[at]??0;
    const rect=changed?src.body[key][face]:src.frames[P.name]?.[strikeCell(src,P,changed,at)]?.[face]||src.frames.idle[0][face];
    const shown=src.profile.clips[P.name]?.[strikeCell(src,P,changed,at)]??0;
    let outline=Foot437.outline(src.role,changed?key:shown,face,changed);
    const ready=pages.get(rect[0]),image=outline&&ready;
    draws++;
    if(!ready){misses++;want(rect[0],true)}
    const idle=changed?src.body[0][face]:src.frames.idle[0][face];
    const [,sx,sy,w,h,ax,ay,unit]=image?rect:idle;
    const art=image||pages.get(idle[0]);
    if(!art)return null;
    if(!image)outline=Foot437.outline(src.role,0,face);
    const scale=TW/unit,dx=x-ax*scale,dy=y-ay*scale;
    Foot437.ground(x,y-TW*16/187.96,TW*MINI_BASE,!opt?.filter&&p?.color,outline);
    // Use the socket of the image actually shown, even on a cache miss.
    const socket=changed&&src.sockets[image?key:0];
    const spear=src.role==='trajan' && p?.wR?.key==='hasta' &&
      readyHasta(p,socket,face,image?key:0,P.name);
    if(spear)drawHasta(spear,x,y,opt,false);
    const sling=src.role==='damnatio'&&p?.wR?.key==='sling'&&
      slingCell(p,socket,image?key:0,face,x,y,changed);
    if(sling)slingPaint(sling,x,y,opt,false);
    if(socket)gear(src,p,socket,face,x,y,opt,false);
    // Only clip the body. Both hands, weapon tips, trails and projectiles
    // keep their original sockets, transforms and front/back ordering.
    const top=dy+h*scale*.05;
    ctx.save();
    try{
      const cut=Foot437.cell(art,outline,sx,sy,w,h,ax,ay,unit/187.96);
      if(!cut)Foot437.clip(outline,x,y,TW/187.96);
      const from=cut||art,fx=cut?0:sx,fy=cut?0:sy;
      if(opt?.dim)ctx.globalAlpha=opt.dim;
      if(opt?.filter)ctx.filter=opt.filter;
      ctx.drawImage(from,fx,fy,w,h,dx,dy,w*scale,h*scale);
      const flash=P.flash??opt?.flash;
      if(flash){
        ctx.globalAlpha=flash;ctx.globalCompositeOperation='lighter';
        ctx.drawImage(from,fx,fy,w,h,dx,dy,w*scale,h*scale);
      }
    }finally{ctx.restore();Foot437.aim.cut=null}
    AN100.stats.cells++;
    if(spear){
      drawHasta(spear,x,y,opt,true);
      if(image&&P.name==='attack'&&top!=null)hastaLight(p,src,P,changed,face,x,y,spear);
    }
    if(sling)slingPaint(sling,x,y,opt,true);
    if(socket)gear(src,p,socket,face,x,y,opt,true);
    if(image && P.name==='attack' && top!=null)bladeTrail(p,src,P,changed,face,x,y);
    drawn.set(p,{role:src.role,changed:!!changed,name:image?P.name:'idle',i:image?P.i:0,face,contact:src.contact,
      outcome:P.outcome,t:paintTime ?? an100Now()});
    return top;
  }

  // The moving contours come with the player's first tap in the menu. By the
  // time a match opens they are there, and no first step slides in the idle
  // pose while they compete with the fighters' own pictures.
  if(available&&!HEADLESS)addEventListener('pointerdown',()=>Foot437.start(),{once:true,capture:true,passive:true});

  return {ownsSling,paintStone,finishSling:q=>slingFeedback.delete(q),available,front,marker,stats,detail,sync,asset,decode,refresh,sample:p=>drawn.get(p)};
})();
