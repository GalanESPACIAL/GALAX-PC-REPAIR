/* =====================================================================
   GALAX PC REPAIR — i18n ES/EN (interfaz estática + storefront docs).
   Traduce textos de UI por coincidencia exacta; el contenido de catálogo
   (nombres de productos, categorías, descripciones) se conserva en español.
   Preferencia persistida en localStorage['galax_lang'].
   ===================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'galax_lang';
  const LANGS = {
    es: { name: 'Español', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABHVBMVEVHcEyLExeJEhWKERWHFhicHySeISVzCwySGBtxCQyHEBOdHySHExh0CQyAGiNzCgyZHSGYGyF9CxD6uACtFBioEhb6uQCvGBuYDxGdDhKiEBT6vQC0HCH7xQD7wwD6tgD5sAD5swD7vgC5JCm3ICT7wQD6uwCNERStICWHDRCNDA7PoQD0vgHYdArfgwfUawy9hgHolgehICVwCQvzuwDxrwDdfQnDjAXWowOgFRl/DA62bj3wqgCXGBykFRjHXwumSRaiGyDvqAC9OxbLUhivYRrdkAu9awq1Ow2giTG9RxO+cwviigyXJhjfrxC1MxD7vwDqngDAe0G7mkXotgmKUWDSgBPAiESLNhvHnlCTPCSVaEC4gqB0LzrIoi/K+H89AAAAE3RSTlMAsebKHdW+1Wi+vp9Vcwufey8vPPIkkAAAASJJREFUGNM90D1PwmAYheH7efu0tZSgVhmMJgZNRME4OPkf/N3G0eigRiaDEMHwWZXWfrwOJaxX7pzhCKpOZkFcN3eLJQCoZupd8gvAATncSQlBcoqR6wWAQAJktDPAfbn4kuvFhoEMoABvW6E1Oh5wPk6b9j2uWOxVIbejEULjxHukyyAvrMHfeWsanSQIfmdMqwaTlJA5RR0UBD987Tjx55g0ZO1oLPi0YyPhWT/UNRv/W8GHD91LhoTMqRxQttIuTjKnHvY2bD0Uujy1Z05taapxgwVQeIj2h5SxEwdUObBd6lHe74MAmJvsZxok2Ci4P5T21K7dhSrHEgUK4pYAWNk4oET0tlYEqb2BGQLY3ZRncdw8r55t6J+YvxKMV67yf3jAdEcHf8kJAAAAAElFTkSuQmCC' },
    cs: { name: 'Čeština', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABKVBMVEVHcEyZCQ3X19elDRHX19fS0tLW1taZCQ2WCQyZCAzQ0NDT09PJycnQ0NDT09OnDhKXDQ2mDhPT09OdCxDV1dWjDRDS0tKLABfR0dGkDRJ9ma/Y2NiqEBNbJD7////TERbREBTMDRHPDxQWToXVEhgXUYgTSYIRR4DUEhcUS4MZVIvODhMRRX4dWI34+fnMzc3JDBDEDBHw8fGWCAu/DxT29vaeCg27Cw/n5+erDBAZTnoSQG4URHS1CxDHx8dtkrbp6uwiXZHu7u7b3+PT09MPOmgWSXbtoaPjZ2o4OmloLlDOFByiDBCRIzobU3/KEBXF0t+mHjDrk5bog4ahtszZJStEcJzeRkopPnHoh4mxxNbWNDiwX2Hu1NSxHCvZ2dkSR36BKER3HjGviZonAAAAHnRSTlMAn9Ndn74n1b5yr98Tymi8Ha97L1Xo6Au3yrvD5MmUFjagAAABD0lEQVQY02XR11bCQBhG0aEmdLBXAoQUYiYNTQFiqgIKYu/9/R/CmajIiv/lPt+amwEgW05vJwvJTHppJVsE31csl8CWHJi+pvmuGbyF4VppI5/PFORQBmeeE9R/T8ID09WkAxSgBx2/HjsUehBCwXuMh0PQE6AgMIwj/Q/YafrWjYVjJvIOC8/jAXOH5bjO9V94eQYDGs9ZThTHFzd3o6vL4fBh9KToOOC5eD/l222epyiq0WjtqTroR8+IJ6dzRh4F/Mz4dYGRN9Uu6L9H84jnjsORKH6g+QIjV3AYTGf7+NRZK2LsioHCp7VTqdUqm6uTiWXZtmEYtqV3SbCbqv78zvpyKpcgCYIgE7kq+AJn20NRTxFyUQAAAABJRU5ErkJggg==' },
    da: { name: 'Dansk', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABFFBMVEVHcEyjDiiWCiCNCRqnEy6dECiHBxeZDCGxGzyjECm2HkGMCBmLBhaMBxiLBxixGTqeECmfESigDSa+kpqgDye0Gz+GBRapEi+yHD6zGjzU1NSSJCTMpq7CfImPCBvIo6rT09O7mp9tACTGxsatZXDCwsKrdn3HDjH////HDyzEDirKETHJDy++DCTADCbKEjS5CiDPGT7xxcy8CyLOFzrCDSejCiDQHEHMFTfCGz+cCBvzyNC5DiqvCySpCR3ppK/77e/liZu4EC7hhZOsEy7BGDjttr69EjHVeon++vuzDSbKWmvMJD/WTWPkh5jqqbPnmafpucPq6url4eK4Gj7sq7f0ztXik57yztTeZ37asrjf1deFnZAvAAAAJ3RSTlMAvne0shq0s7S0cNf8xqbXWC3htJj5Z96lyKcHw4KCtLTAB978tLRfbW7uAAABF0lEQVQYGQXBUWvTUBgA0PM1t6Fb2rLNIlUQ3OjDHgV/gP//SVDwbQrTuq5s7aQjadPcxnOC4XAatcmp2MX5Egzz1VNyXn1ZYh51R7cu5MuF75LT4jet9fO7XWo+OdJuPp4k0ILkbKUTGRK0CtDohCx2DBi3ChqTRidkAQkKSUsnZEKFxOttE+tmWu9v+juC6qIcH5Lq/Veo3TM/zl5cnP0bXT0nk/560q/F6vqXlWce+RyS/rD5q4tSu4jjqH4yu3x9vJMsb/edgJ9UOg8PZUHi2IkMKge9Ui6KPDAkskDloFfKkBBZwEFPKZNItKc3050P+7pHKQOJdvxjW/oziLd0I3TfzO/DbFMcwc22n770J4MYbY/+A7F2eoFnpfXIAAAAAElFTkSuQmCC' },
    de: { name: 'Deutsch', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAYAAABB7B6eAAACB0lEQVQ4jb2Uz27TQBCHv7E3Jgkqf1wgKJQWFVQhDvRQiQMSJySkqm/AhQNPwZEzz8CFd4AL6gPAE1RVlJa0DUpRoRASJ3a8w8GmtNa6NAcYaeRZa/b7eX5rrQBUq9VbcRyvicgDa+2iiFwBPGCoql9EZAdoi8im53mbYRi2er3egJKo1Wo3oihaE5Hn4vv++zRNHwNStsERKiL7QAc4AIae5xlr7SXgtqo2f/ME0CnAU4f3L+H/RcAcX8wDTWA2X4+Br8Ae0JsSLMAyYJaBp8ATIOTkgRyvR0Ab2AK2yU63C3zPswZcABZy8ArQB2QddB4IToEX/wJ1PIt1BGwAxhYaToO7wGUCClgKZ3BWsAtahB8JKOUTlIHPKqDkFpk5mHkEwV2oLIBXz2azfbA/IPkMyS4knyDegbgDOimH+yFcXIHGfTDhS2iuQjVwfJZrdx5JFyb7MPkGGmfv/MtQuQ5BAwYR7G6ACe455nJBC3WlkaXTF5ulWjDOBpehZX6Uma9gFYzmTXECwwjGMUwmWYMAxofAh3OVLI/ulr+IxHE+gVpodSBO0DSlC7Q0lUOrpKjWFWaxzCtcE0WCClTzDEwm7gmoQpLAYASHP6E/QK1l3aDycTTW14nl7cNn7J304k+8ecX5uRnupBFLgyFLqiyi3FS4qpa6KqkqB2ppW+WDTXi3+oLtX7C1H1G5/Ms2AAAAAElFTkSuQmCC' },
    et: { name: 'Eesti keel', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABGlBMVEVHcEwCcbQBaq8CcbYBXagBbLIIbK0CY6vGxsbKysrIyMjIyMi+vr7Kysq+vr6+vr6/v78CbLIDbLEAXagFbbMBX6kBZq4XdKICd7gDebnAwMC+vr6ioqK+vr68vLy5ubkAAAD///8AeNAAf9MAgtUAbssAddAAfdMAhdYAcc4AbL74+PgAe9IAW6bk5OQAVY4AfMgAdM/FxcXS0tLOzs4AcbkAZ8MAVaEAg9AAd7re3t7Y2Njq6uq/v7/v7+/19fW8vLwCBAUARH0AX6IAUpgALU9xcXEACxWzs7OoqKgAecYNFyAAa8gAc8OdnZ0AaLCXl5cAdLfp6enJyckAJ0UAOGMAYbErKytPT08AOnAAbLQjIyNbW1v9/f0cXOK0AAAAIHRSTlMA1bmfxccdr3HA5rLTyl6fHXtVZi/k6Atru7ovC9nDu4JPKpgAAAD8SURBVBgZdcHRSsJQHMDh3//sTJdjwSzmjBAjQ8OLbrqJ3qGnFnqCCkHxJjI1UVPnyDNPMYgi8vuEQnmiDIgcinJG5ArBQqp1NsAJzuvFmvtZ5pKFMciNnYMBq8FN2vT5sm1OdDwEg0XjAg9o/BTGogGD1biQgMYnxQBOMLVhxWgdLTdohZ8aDM31uVxFqkvurHQgUzW6fKrsHNWVOv9T7KHYQ7GH5nbiPYsXr72kbMcDcu1wJXf9hB/VNBJW2bC20y/8NqTdIaf4o0PO0VA6Ou5B401qHb5ZkWsrj1aBylooW1w1xlEviKcDCbbenNypXX4U/fdwVl5YNf8EijFZC3+PCLIAAAAASUVORK5CYII=' },
    en: { name: 'English', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABU1BMVEVHcEwZNWgELWsDJmTBvsMAET8DKWYBGlMAFUqhEyvIu8CuaWmxpKisVWW4dYAAEkO7m58CImCoFjYIG06SCxtDU3nWyczHfI6bVl9TYIXADCbKETHEDirMFTjLEzXHDyz////xyM7zytEFLnEAJW0AGFf7+vsAFU7e4egGMnkDHVvSRV4EI2YCHmJxgabffY733eEyToSVCRzeh5fuxMxjdJ377e/10th7jrLLIT/adYb19Pbvwcrlk6HuucKrEzHRJ0jRtbqWob3usr2zCiHyzNPV2N7DOFC6obfRN1DFpqsiNWaLlLTMUWPLysr55unXVGn11tr66ez99/ivFTOzvdKgqcTfZX4xV5OqlavVX3EdPn6/GjBVaJe5qqwAED7dbIFSXXv22N7oqLHpoKzq7fN0i7Nwd5k4R25BU4EQKGbowMa/rMGCiqK1UWGOHy23WWnzyI6uAAAAGnRSTlMAoNjNHdW8scJdcwty/smd/ugv6C/k/ru75KWKX+8AAAFxSURBVBjTTdHVW8JwFMbxg4IMu2PFb8kCFmyjG+myFRTszv//yiH6PH4u3+/dOQDeWc/M1NT0jGc2sDoHE97AImxtSlJC5lzFo3xzZdrv92M7C19dqCVP40g6kzm5QlE2H3Zp6lX6GrQ3vXB1ID5wMktRLM/z5/WGhbQQcPLZSapQRsfnLE27wbGSZaQp4yCbicxpDkksTbBmXVWN9DCiPIF5cn94w9rxnsgSBMvsZVFac0rVJhR1laIomiboAkHouf1eLGbkrFoUjqjJ7gq6SBeO47tRyP+f//afoGYzRizWi5f1IJmczHhNH0GxWnISomjtVRiSZESjkrH3D6VSC0ye18R4Q62bDIkzErod2E5LCF2CEm6ju6Q1jIQZHGdejlH2ItVujUMbpRp9LjIJgpIQjc5Fqn8NTnrQeVQEQYi8joMgPEvI7ux+QvdjYQMb33ptORpthlzKe7U72obFgPf3O3PrgfklzOfzYZ55L3wDpplKqirc+Q0AAAAASUVORK5CYII=' },
    fr: { name: 'Français', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAYAAABB7B6eAAACSklEQVQ4jY2Uz2oTURjFf9/NNAkRQWlMQatIlW67E+lK0IXQR3Aj+gQufRJXLuw7KIgobnXZZW2L/xeR1mJNTWZyv+Mid5ImTdvMzIWQgXO+3zn3jgHU7zy8nv/Tmolb7r5k7k2kMH++cfj+2ZNfwDd33wkhbErajDFuraysdDjhejG/fKXWL9Zc/cdZ5fajN91OvAtmWICQoQBIMFen1WpRFAV5ntPr9cjznBCCNjY22t7tff10/8EupkOhTDFeAN1Q0b0chPURWYx+j2oDLID7QNgdEFaZo9lsjk0niTzPLc/zhd6fg4U9GUrzBCpkQM2gb85O7JGhJCofGZTL/Ri+mVGr1ajVajQqGRctpDeOyttEocE/GZ6EsZHoKQaTl+RYIhveGiyHKQaTJmc6+CAilKIaNxpFBOMdlLGdPv5A0NLv0kjCpSkRTRrMEhFK840IyjZcJxnIwTVYZxkkAk0QaEigox0k4RSbZiBwRHpG4gzExwksERwxOLODRIAxXnDZDeUukoMsxTJxLk5XHyQ/haCkGI9ocvoZCXQCwfGSj+4gZjsH5S6aPAc+Ikiiw2/RyEAzEPiwgyNGUztwh1iAYlrC8wrtdptqtTr8/oQQhuJl7tM6yMd2Ue8APAr4CdoyfB8RlYfG9vb2PHBNUsvMrFqtUq/XqdfrVIo+ex6xRFBIdCX+4nTkctfbzPCPwp+DveT7ux/lZAC/gdXV1wCsr6+fW1xcvBljXO50OsuSluJh9+oX+pcQDUlRaNfRjsSHoqdXT9n//B8uy1/qtZFgGQAAAABJRU5ErkJggg==' },
    ga: { name: 'Gaeilge', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAYAAABB7B6eAAACfElEQVQ4jZWUsWtbVxjFf/fq6Um2CymJa0PjhuIW081bIJkC7VL8Z3ToVHD/iozZ2qmLIXQsBJylZC20o6FLiI1JSGlcDC6JXOs+3XMyvCc9ybKxe0Ho8bh85/udc6QA8MWP258qV1uy78p53fYycrxRLpw+fvDtP8ArSQcxxue2n+ecX2xubg645Pz2/b3bvTzcCvY3xcYP3/1aKX1JEQPdDiF2IYAxnWKBlZUVqqoipcRwOCSlRIzRe3t7R4yGL/3z9jHWqewC60PMZyh9XETCsBJFlr7q3FwidAtkYQtssIhlyfLy8sx2tkkphZTSajp9t5o/6CBFsOkEU0ZY6HTJWfz594DCFgQmw+uPsY3sOfwQAr1ej16vh/tdwmIBGFQvhevn/2QsU0hCMsR6uNQK2LrM5vZItUBDXQvVIrYprGZrhZntxzRXnoml7WBs3CxetLaEqcH1t64UcENAa9E0gVQTSMJhXsAXZHB+/kXbo1q4zsAiWthxLmTrmhmMhSYCagimM/B0k+qLF7VoXsCNgM4RuMlgbFEEa8oe/keL5giaGdI4ZE+Gq2nF+ML1CRprpggmFtVDAxoLUTfiaoKprS8NWSJIOAbcoDEJ+ToZaLZNTcAtwdgWtS2aacO1LDpHcT7kSZPOEq5GMKrfVX04OjqiLMvJ/0+Mccah2R9aa08a5Tbk0Zt/IY2M/ZflF1gnmJy7LO7v798C7theCSGEsizp9/v0+33KkCkHFRGwTJXFIImTs8zb4ciSnxXIfwT7p3DG7vGj3dfT9CfA/Ye/ALCzs7O0trb2ec55YzAYbNheJ5194uP0kfGiTbZ0bPlA+HcRn3795PDwPXPlzVxfYd1tAAAAAElFTkSuQmCC' },
    hr: { name: 'Hrvatski', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABGlBMVEVHcEwLC2APD3ALC2HSBwfSAQHVAQELC2MODmXTAQHUAQELC2HXAgLQAgIQEHMQEHDXAgIMDGPPAQEODmwAAF0REXQPD27SAQHRFxfVAwP/AAD///8VFZMQEIUQEIESEokNDXQYGJf29vbaAADPAAATE47pAADwAAAJCV5GRqPU1NQODn3ExMT2AAD7hYf5AAD/eXn/7e0NDWv/QUH909MREXn/trb/i4uwT2L/JSX/cHD/YmJDNZleXq9YWK8sLJZxbbudnc0UFH38mprz5OpFUaX/VVVnV5f/Njb/Z2djbHibPV7Y2OkzIInVNDStZI3HODgxMXb/l5ffanL/TU3/xMTYFivtT1SrMFmTZWyESHhcTIprdo94Q3ByG8haAAAAGnRSTlMA2F1yI8y6viNvwp/Yr8qvn8/k6Avkt+gLVekrQaAAAAENSURBVBjTbZHVcoNAFEA3CRZPXQJEkEDT4E7cpe76/7/RJUBLZ3Ke9p5z574sAEi2kisUUKySPUNOQQiSRQHGMHwLwvMMw7InKFYs5vZZlgVM5/wPOVjg+ZbcgUGOpPPmbF7ijWT4+lyvZ+//gqvP509L52PzvXDicAduJmp1i7VS/NdHfem6uj8xLsFFM/RVQ1Js/TkamokwtRXFUncEy7cVz9gR1AdPWiXD1Wg4E7tifyhJXnxqOroHYgNCNkiSXEj27UDs93rigG4LYBx4CMdx190ahKIoehvI2HORDnw9CGQNPiG/mm4HwTTNI7xcPi4daJpWD9EEAQelNBH9ziGRzuTxvVQKz2cI8AMZFTud9nSgVgAAAABJRU5ErkJggg==' },
    it: { name: 'Italiano', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAAtFBMVEVHcEwCilCaGyPKysrGxMQJj1aRFh6aHCSkJC7KysrLycnMzMzJycm6uroBbTQDjVTV1dWpJS+hJi8Ij1gCj1YBdjkAczeHEBjGxsYAcTkAcTYAcDURdD/////MJzPBHynFIi0AnVUAmVHIJTD89vYAoFoAk0kAlk0Aj0TOKzeRFR28HSaeGySxGiPY19cVnloWpGEFhkgAjFK+KjUAfD0AgUOmISoUmFIAdjnn5eXv7+/+/v6kUVilAAAAHXRSTlMA2Gh7p8XVwq75ylUvC6+huuQbIGvJZiDoG+TAt1sNovIAAADLSURBVBgZBcFLSgNBFADAep1uY76KIbqRuNEL5P43ETcBERUFiQEdZ+ZZNbFZtDGjrfuYT6cdcPV7Vtvdd/yxWqQTjzGS83tifwSLD7vD7vU6O3hvm9gf0bv4AKYNdLOqr3oAwElR0RMAOIGaegGAE7RBEQIJAE2qBA0AGgOlNhoAWmOwHCuaBAADFNkk5wCDgaQkSQFgIFGVUQEAEgoKAGQmy6JWZVZTdxtvNwfAEtWlQxytP9dfzx5I5Dg8xTYmL8Aq8ycUIrrt6z9zG0n+QfkvmQAAAABJRU5ErkJggg==' },
    lv: { name: 'Latviešu', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAAtFBMVEVHcEyFIjF1GCVlEBuRLT+UL0FnERx+HCp9Hi16Hy52GCV9Hy2SLT+RLUB9Hy99IC90Iy9mER2FITH///+eIzaZHzKNGSmWHS+RHCyjKT2mLUKgJjqoMUacIDOIGCd7FiOgMUSrNUplEBq4Xm2VL0NyFSKsSFfGho+OJzmTITOBGyuCFSPixMn29vayUmHTnaWoO0yZQE7T09OZKDqEHzDEw8Py4uS/cH3u2Nzp0tWAND91JzLR9hWoAAAAE3RSTlMAsua+1b7Vx2gdsnuun1UvC5/mMMm8PAAAAPFJREFUGNN9ketugyAYQLFeUJveq0ClWkW0c9bL3Jpd3v+99gnaLMuy84ucA+EjIOS5K9uyLHu1XG+2SOO5GNl5flEMV2CPDcPA+6pKUN6lAOcngLFheBoJCASlJ89YFEXH41kFnv7S4AMqISj/Q4MnEK4nnjZCNB1TWnsSfqK+fT9o7nVbigLm60RZv6GX2+EPbv+FGs5z3hWibOv75D/KL9RHbJ4FLg0uRVP0NIwz9DqPDpoQSmkIxM8QHiNqP4ZYhfPD03m/ChW8f1zGYai18gmEKllg3/fxQkqZaGSWmQi73vQ72816uTMdxzF34L4Bjj4rN1+q0BoAAAAASUVORK5CYII=' },
    lt: { name: 'Lietuvių', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA7VBMVEVHcEzTohqSGx/VpRvOmBLUpRyFFBiTGh/UpBuMGBzQnBPWoSCvYyOFFBiAEhXNlxHQnRaNFhuXHSKPGR6OHCbGjhN4EBAAJCa1HSIAZkG+JCq5ISb+wBv+uxWtHCEAakQAYDz+wx8AbUcAcEoBck0AYz7+vhj9uBLBKS+iGBwAdVAAXTkAWDbaqhvxrxGDEhYARyvSphr8tRCSFxznrBTJkQ2cNDJ6MyygJCf2vyCdHyRsQzatpyuKMSudlyTjth/uuB3utRnRnBIjfUbCriZskjZbhDC8oh4YVTccZT07UDhUU0BAPStqHhyMeRX30TzQAAAAF3RSTlMApF1zvdXVwcGnXScLcr/k6C/k6BsbIDDrJs8AAAD7SURBVBgZBcFBa9RAGADQN5tvk2ySIlsoWhFZehA8+P//hXjsraBIpShoim53Jsn4XmPc9Klp2rU5tF0GbtTo71wnkudLHH1+WdbGeLp6Tp+mH1BgSG9/tcixdAEUDNTvZwwunQgUGHCGgXEReL9/oS+PZxgYcRtX3d0jWZU+NPVyeFri5tw3X9PtEVlVWcmYlCkCWVVZyZgUIyFTVSsZJsWImLZUKysZk8IoEeXj7ndBt3m13StG0rtI8foBZiS82Wfa8qU9RsIM4JuVNrejndkMKcG6IreInTk1IANaEE7u/+5sphP+gWHxkLpy/ROY9n/GZav0JQ5P/wEEzmMpTS8nCAAAAABJRU5ErkJggg==' },
    hu: { name: 'Magyar', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA21BMVEVHcEyrKDYxTzctSjK2N0awM0GqJTK0NUSxMT4pRS4uSzU1VTy2NUSsJzU0UjkoRS4zUzolQCqxMD+iLkYuRi7///86X0LTNEVAZ0hDbEzVOEnQL0DQKzw8Y0Q3XT9Hb1DOKDcxUzjVPE7CJTQ0WTz5+PhMc1W4N0ekHisuTTQmQixoiG/FNkbU1NTNO0zLJTX29PTCKzvExMTheYPXU196lX/WQ1JCYEnbYG3fbHje5OB1k3uPp5Souazy2NuyUlzpq7GwKznomKDDz8bvuL3q7uqyw7W4Lz5mfmvmVtfqAAAAFXRSTlMAsrakviPH1W/VI8ef5l1y5r9VCwvhPORIAAAA70lEQVQYGXXBzU4CMRSA0e92bjsVEVj4h6x0w8rEx/DheQYTF8aFGBHITNuZTg2zNZwj2EpDBdn3k8Psm5GtBtUnrGEAViQ2sQNbr0DWtd9CgAzoLbCH6dHKuoMAZEABAYXKGqYEyBlUQQQU5qAQHmzCleEDARTmwJ3ei3lntFi64df2ZqBczQ/yHHb8tzKGMwxnGM5Qbh6bsoNJLa792jF6CUle3yBCAgrM7CLRdME5/Yl1hAQFsG27j3hcRiGSoAAWiHhwQNWV3NuunCgx48GRvajHbQ+tlAu7BOXE4viUy6pvGF03KsdSg99Pu+YPr1RdWx9HBlgAAAAASUVORK5CYII=' },
    mt: { name: 'Malti', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA4VBMVEVHcEyiFyiibGzX19eqEyasFCihDx+SCRasFSnIyMjX19eRCBaOCBSSCRbIyMjT09PT09PQ0NChEyaqEibW1tbV0tLV1dXT09OUCxfGxsbKysq+vr7Z2dnNEyT////NEijPEyrJECTLESbGDiHEDSDRFS3BDR74+PjHECP+/PzRFzDU1NT+/P3w8PCXCheeDBvEESW6DB3AFSukDR3R0dHk5OSPCBSyCxv5+fnZ2NjVycrTHDWtCxvq6urIw8TOzs6qDyKxFy3u4+X++vvfzM/l0tXq3N7t2dz56evIGDD09PTPlWwDAAAAHXRSTlMAJwvYyuZd1bKyu3K/n8XGaB0bwc9VnXu66OQvocdNYJYAAADhSURBVBgZBcFbalNRFADQdR7pSXIlD/WngkpH4Lc4/Y4h4meFCiKS0mBT2bfZXavZL9+Xub6zf7M+1wTevpSy/lKcsHvWl26zMz1+cypf95GX+zNstsfPv+HyuGm9zL9Wm5sD4I4Qkt5t13kAIIRk7n/nT/U74CgEqdH5AUAESUMFAEHS5JMOgJdZ0qRxyQoAkTRpxKQDAE0yAnUFgGySEQodAFoyhMKyAwBDKCo6AOQIigp9On34t3tm+fDx/30oVFxl18fPu2Ax7Y1pJVicIw9lW8oRqNd/FnU6siiXp3wFA39ZRm9iwPcAAAAASUVORK5CYII=' },
    nl: { name: 'Nederlandse', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA0lBMVEVHcEyaJjMTK16PGSSdJjQRKFmYIi4TLmAULmKUHiqYIS0VMmgQKFmRHCYXM2eaJDGZJDCkLTuLLi6gKTcXLl3///8YN3gcP4MaOn2xICyuGycUL2gfQ4i3KDa5LDumGSW0JDEiR4yeHioVM3KhJzX5+PitKTfCxMcbPHQPJVXNbnf29PRieajV1dWGExy4SlS5O0ZNaJ1IY5bt19hRb6XY3ul3jrg0UYzBUlzdpauOFSDks7fDWGGWp8bYkpjIXWehss42SG/m6vHT09OeqsKVRUuZOLYbAAAAFXRSTlMAIyPK1dVvwqq0wl1y5uadVbsLoQs9WUVZAAAA2klEQVQY063R2XaCMBSF4cOY4NiqRFCpKCgQUMBZO9g6vP8rmQAtulYv/e7y73MXAEFtV2RZ1prqi9CCnKBK8Oq604w7ZuqSpmmV+uEwB/eNsxjbtk2Tr0OmGIrOF9PsMcVwn/POB8uKj5TSXfKXWR9eId6Hem6yfP+iH3GS7Oh+6cFsov8j9OD8xGH9vVmli1W0+fTWv0enyw8sRtyA6TLbNIqidEucAPy73DU4QojTz4aHTnjPBhYNnz+NsmeD7zQQxhg1+qUgQICqYvE7HbFaw0hRFIRrItwAgIMuSTrAA+kAAAAASUVORK5CYII=' },
    no: { name: 'Norsk', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABDlBMVEVHcEx8BBd+BRqrFkCcDzCYDCl+BhmWCyiRECyYDSt+BRmiSVOTDimTDCqABhp8BRipFj80Q2KmFDzNvcF8i6EBKV2+eo0yUHe9rbBtdYoAFUCsbXmwCSe5Cy67DDKrByO1CisAH1kBKGS+DzfEFEOlByHBEz+ZCij24OUAGU2aBh09WIWtCy2MmbNgcZHhkKONBx+QoLrcipupEz2TCCGiDzN7i6hJYow8UXuCka6ABRglRXgVL2K8FUG7e4mzEDjio6/hmKh5BRbSc4Rkepz9+frps77P1d+/O1XOT2vchJbk5+3af5KXpr5ygqD01tzDL0345+rGzNfkxMzs2d3oqLejaHK6wtHz5upTXnaAd5hCAAAAHHRSTlMAu5+/aObYxh2xcgsvVc/DoejXe8+62Z3+t8qtWenbvgAAASNJREFUGBkFwctOE1EAANBz752W6SvA0FqkRkJcoJGFib/gf/sHBnauUVPFECxtaTMznes5QdmO18dFF2Jb57wFyjYV6aNxZ9tsB+/vuY2Rrrs0CZ+HS4ziarZqeOMRNqaFJSLATw2Z3EaRCBtoGjKJAhGgQSZBEefjtJ3W93zI38gk3LwUg4unYpvUTkJ9Pdw1g9j9mo/CafiyW4KMRZvnfzfjQ+g9Clfh9bpMuodFXmYo4ew5vb1cLlavqt/1oarOr05zSundy8XZrDgJzXdPU/zYf3qu24p1Fe5mxZ8dMib/3LY8kOgr5CADWkhAlGSJkhYS9HtlJB6XvfGAG6SEfh/h2uQuxqoLu6NzhRfoD8uv4ehQ7IFRCId9nuwN1mW3/w8c628oGL0ZJQAAAABJRU5ErkJggg==' },
    pl: { name: 'Polski', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA8FBMVEVHcEzT09OvDy6qDiqkCyadCSDX19efCiPT09PX19eeCSGrDivX19fW1tbQ0NDR0dGkCybJycmcDSPT09OiCiOiDCSjCybT09PV1dWLABfPz8+cCR/Pz8/bETP////bEjrZETbXEDPdFD7VDzDUDi7RDCveGEL5+fnY2NjKDCr29vbw8PDXF0CkCiTEDzDBCyfU1NSzDzDs7Ozo6OjLy8vshJe1Eza7CyjGxsaeCSCwCyaZCB3ukqXrcozz0NbmZ37cM1XNDzLg4OD87/LzrrzeJUniRmTworDui6Dvn63yqbn52uG4FTrHeIq5FjyyX20xSTwtAAAAHXRSTlMAucXmzdjJusXYn6+fJ6/maBMdaHtVL3tVC8HD/jKot7AAAADbSURBVBgZBcG5TgJRFADQcx9Pthk0RGJcYmOjMfH/e2u/QBILCwuDEMMiA/MYzwmTfnPoKceqim1eAdO0zcO729+uYRAXX9dOTTNRb6tZjqe0AWCUB4F92xtnBQB/1kAtAQAApCEAAJATAABAAgAAyHov3WlrPxgezuYAZtN8v56jRfEYzW5QpcU44iPHAi0F74Eg6ed8QktBQJCCOn9rKRAIkhBkKAgEkhDIKAQCiRBI+bjx8AOXPhEE+rKp126kLd3zeKLYM+yt67dI52kJ3JSu25USrlb9tPwHVIRFfWFtS+IAAAAASUVORK5CYII=' },
    pt: { name: 'Português', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABPlBMVEVHcEwCaQLQAQEATgAASwACbQLQAgLRAQEFYAXLAQG+AADNAQHKAwO7DQ29AAC/BQW+AAC/AABdPAIBZQHRAQECbgIDbQPNAAAAUAAATgC8AABbJgC5AAD/AAD1AAACeAAAawAAZAAAcwABcgAAdQADaQDpAAAAbgDLAAAAYQAAZwDGAAAAcAAAVQDBAAAAWQAAXgDUAAC9AABQkQAAewDiAAAAUwDaAADwAAD7BQBvMgDgXADGZRqqu9z5AAD+AADpXwDzJgA3iADqQgPZagDWcwyZjwisvwCggQvqJh1oPAB0QADXpgAhdgBzPwDPhAnltwB/owDmNhPUgRrjawCgmRjP1QDBeilRcQ5MaBYzfgDzLCe5SBDDPRbkRhfeUxf1ERGdfp/nydHxsai2psLra2/fazf5xMOJqwD52NczdmeZAAAAHXRSTlMA1cfHsr+v5h172FUvC7sdn8+durdroWZm5MPoam2q+LoAAAEJSURBVBgZZcFrSwJBGIDR552d0R1Td9GkDCK8QPX//0lEn0IC7Usbec11bzOB4SZ0jhB2ZFlCz6dKZMtRFCZixpQescUkUTkvRW9DaUY2lfvDgASDe3xi7HO+gF7jraUzSDA4CWDGr3cEBQnGuSrOp5zTrbwwTu76eqkm2YKTQOGMEy5Xand71eaPSsWJjdfDttiNn1JTWLEFo1lOsU1zaiosbJFFm5HCdYaWk0A3V2TMjR8+SKv01DRkGNPQWbWvqj017U1hDM+62/822YITrTGGlJBqN+ecIiUl5B/lSKOu1rpCxtRu0NYy/xDw1/HnhW24NURqnb9KMFgdOOp475ouyIj37e36BwnTbRKp3nhRAAAAAElFTkSuQmCC' },
    ro: { name: 'Română', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAAvVBMVEVHcEwCN3zKpxO8kwzNqhcHIVwMPHmXCheaCxikECDIpRYAIWSaCxnJpxW6lxoIQIcDPYMDO4ACPIHTtB+hEybUsxsAIWQAIGIAJl6HABC+mBDIDSD91BrLDyMAOYfEDB7BCxv90hf8yxP80BX8zhMAKXwAPI0ALYD91h3OECYANogAMIMAI2v7yRKRCBIAM4YLNXa8DiCxCRcELXAAQJD4wRGlDBsVPXoVRYGcChjWrBL3xxXpwRnfuxfGng0sw5XiAAAAG3RSTlMA2OisxbLJ2cKue8VoVQsgu6FrnRsvZuQbIC9+qqm9AAAA2klEQVQYGQXBQWoUQRQA0Perf2VGup0kQwiagFfwAt4fz+DOlYJZSFuB7lCp9r3J7XweI27iPs63uQMPpcTdhfPmKYV330vlOL4SXx6xuv5FO32KV7wYzwkrwP7z5oSlpbyul9UGDUBjSlabhYZq7jRI23lb1KOhQsOYFLZFhVqVcmkYyGmh6iqFwMC9RO1QEAxIr6nqOoXAGyRSp7MLGJCQenaGwEAikLtugAEQhDTKAAMzBEiGE9PnY98gAOnkT3vjGN8+6FyRW/8R81x+A5fl3/suiZg+/voPt+VO6bKhOqsAAAAASUVORK5CYII=' },
    sk: { name: 'Slovenčina', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABGlBMVEVHcEzR0dG6ExvX19fR0dGwEBXX19e0ERezEBe1ERfW1tauFBqrDBOsDhTZ2dnJycnT09PT09PV1dXS0tLPz8/Pz88JGB3///8JRprtGCDrFR3pExkKSp4IQpYKTaHuGyTWExoUWafW1tYMUaPp6envHynx8PD29vYHP5DCFh/fExrwJzEGMnLnHSf5+fmsDBHwO0SdJEIxa7HLy8v3mp+ht9MNS40ZTpHOERfFDxa4EBaMYopKfbrP3Oy/0OZTMmsmPYbPGitwOGt0ncpsiLqWcZfg4OBsXZDvTlf6wsX0Zm31eYD4p6v2io/c5fG3ITqxHzmKFSeZM1ivV3SPnbBcisLDMUjIYHR2cqH2g4r7z9KaO2D5tbjCKkKMBMsLAAAAFnRSTlMAsl2fxKTVud/KJxMncr8TaHtV6OT+lbtWEQAAASFJREFUGNNtkVdzgkAURhdFsZeUEQKCCywqBAWCEcHeS0zv5f//jSyCMTPJeTznm/tyAUgVorl4PE5Gi0epPAjIF0iQE+eygpHluSiKxyRBEOTJqXgBxGrpQNUfyLLSqOLQKP1DGN7WG3tjK3+Cohlr20Cr3+ERtCZWV1vaqy3yrKdJq9+77vVbU3gO2hB2Nfvz/UrzJInneY7jaJquhUEztgby+J3Hmi7jcAmhtfz6WOjC635Ol3dBgtIUH+EW8EeXa35oj++fZxJvPYwHw70fDu6AqSMkoJeZwTCMwIxuTNO8HbFqE9R1JGCYgDMflg3Cwe91GHS14qOqB89WcKjXExQVo5IJ13U7joMnTsdtUiAZSYffSWciWX+QSMayGfANCZw6MviBLHkAAAAASUVORK5CYII=' },
    sl: { name: 'Slovenščina', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAYAAABB7B6eAAACl0lEQVQ4jbWTO08UYRSGn28YZ5g1KiIXRReVa0kstNDCQi3Un2Bp4r/wH1iolYUWEnsTEzHBYAfKUqCJ6wZYcQWvyEWXzGZ3Zud7LQaJkRDBy5Oc5v2Sc95z+QxAoVA44jjOReCEpC5JLZIcoCLpCzBvrZ11HGda0nSSJMWBgYGQTRgbGzvo+/5FY8xlMzU19VjSGd/3TRAEeJ6H4zgYY7DWUq/XieOYKIqo1WpEUQQgSQvAnKQloGKtdYEmoBvocF3X1Go1XElns9ksmUxm3cHqKlgLTU0b3UkiiiITRVF7HMft9Xoday0ADQ0NeJ5HEAQkSUI+n4dCoaBqtaof3L0V6sD+ZbW1rur+YFl/SqVSUS6Xk/Orw/mSiOseS8sB5dmlzca8JSThSloXSiUoL8bcvNnEp4/w+VXE06dw+DB0dGwveZKI0VGLGRzM68mTboaGfBYW4FznDNcf9ZAkcOV0kWcrvQAEAfT3Q29vGl1dkM3C3r3Q3AxhCCsrMDMD4+MwPFxhbu4FQF5QFUgg7THfdO/aJ92+WlJAuK5vP0LBqAy8VHpZjevtHXA+E9sGFmn5iw1UgElc0Ianj7b9LxL/jGXDFf07BCjtoJvXXGCEY0zSzzS7KLODmDK7WaaZt3QySzdT9FGkh2n6iPE3Tb2f95zhAae4gbnNcV1i4qcNbI23ZHnHIRZoIWYHAK0scpQ3HGGeEJgAzHNQP2y7wO8IgRz8zx2ABdwfNxSRHlYNqK9pBnABD/DXYquOItI1uwKKqaAEPgBFGfPVQoKUEewDOgVtBoxHOs7GtcLeWlEBMelovgKrIAsjLsbkqtKdGB6ehPdA+hF/YRB2HoKeBPpC6BN0AVlBqyAjSARLglkL4xaGzkPpO82tnRnPkjNTAAAAAElFTkSuQmCC' },
    fi: { name: 'Suomen kieli', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABDlBMVEVHcEzMzMzNzc3Nzc3Q0NDZ2dnNzc3Q0NDGxsbBwcG+vr7X19e+vr6+vr7X19eMn7ACOmsBOGoCN2hRcpHJycnR0dHS0tLZ2dnPz8++vr7KysoAIU6Li6IAIEwAIE1/i5xPYXy5ubn///8AOXQAKmYAPHgANnMALWoAMG35+fkAKGIAM3AALGgAJFrp6uvU1NTv7+/Z2dkAJl9deZ6hs8hniKz39/fQ0NA9XonW3OXm5ub09PTNzc3Kyso/Y5AhRXhEapakuc8zUHdmf6K/v7+8vLxbdZoAMmSXpruLnLTh4eHHx8cYS4KtvdAoWIshUISot8saP3QANWeSq8UAHkoAHUgpQmUAHEalus/+/v6iWZHFAAAAInRSTlMAVcGvtL9zymcc0yC/n9fZz7qdey8L6KHk2eS3C+jKrf67gvf7wQAAARZJREFUGBlVwblPwlAAwOHfu3pYqBiiHCFxNEYXFvH/3xycnEw8EhdupECltfY9OYyB7xNExdksFFuzuhizEzonzG1r/oVOLDVr6SelE/biMquK7kkfuHuE2rT3alJbYSXzqq8p2BiChQc2VmxUkfyxHJOWHYvigIk1qvsRxRZFeDOZ5+xUqpG4n4JFYaCERh4s64vWs7rS7SkWhaEEx8BMSLxFUAidWhQGShwYMjwIQGoU18kyGuEwZOBBQMFYF/H3EwiH8b1GPop0SR7LROpUrtgyWeN9CJ9sjGgh2TMZxyR7GR6HhAQ/bjbPw1DNe/xL0WZZfxuIzo9yatFeytZ8RWVdCV6EL8SanU42Nb6zp4kUhVj/AstYau8VhfvrAAAAAElFTkSuQmCC' },
    sv: { name: 'Svenska', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABCFBMVEVHcEwFRHYAQnYBSn0AP3EDX5AAMF4AMF4BVIYALlwAMF8NO3YDRHbFmQABPG/TrwLTrwEBRnoCX48BToEANGMDVIRwg0BuhUYCWYkCWosALFoAQHJmbTVfZjUAUZL/zQAAVJQATIz/0AD+xgAAV5b+yQAARYMAYp8AQYEAR4cAZqEAPnwAT4/+wwAAOnUAWpkASor9ywAAX5x8k04AN2wARHkAXY8APnGDmUwAUIdBdnG6pyXRrAgALFqBjUfwuAAyY24UXYgjWXADYpgASXzpwQUAMGB9hkV3fT8mbIMSVoSQlj/YuxdDaWQhX3UAWIlshU7DlgAcQ1Z+iUecoT2LlUPAsCK/kQGXeBGwAAAAHnRSTlMAHcWyYa7Yyce7cgsv2a+duuRr6J1Ve8/Z16Hkt/4OkUsaAAABGklEQVQYGQXBwU7UQAAA0NfpUGRXWrYiKhATE/wAL578/5PhqInRGwKiCWzosCx0Znyv0azu21Wt27pbNzUBTVuanU/2uW1Gyz/8SM/U4UxoPk+QVzdWNVuXE64t01GEDGSG9HdWGERklkBiVvQI73JmiSwl81yKPqVtjjjt1o6vMFPok+Hhfayrw2/k34wvDnZuumZPrE9Tbb6kNRmMJhQWxjEig9GEggW66OOv3eHR4c/p6Phu9Z0Fhr3n2J1zqeTJ23OXPpT9+3Dx7/YkhjnOCjDYXrkUglZkVvSKabAlC7Q2QVH06TW2WzkLtIjrXnx4OkynGplAS9uJ9sLF1cvrfu3gDU/QGTdfmxByBZbNY7dIpWpe3W3qfxBfg1lHOXHLAAAAAElFTkSuQmCC' },
    vi: { name: 'Tiếng Việt', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAAq1BMVEVHcEzSAQHRAQHMAQHRAADXAgLKAQHMAQHKAgLDAAC6DQ3NAADGBQXMAAC+AAC9AAC+AADKAQHIBATVAgLSAQHZAwPGAAC8AAD/AADWAAD1AAD4AAD/6wDwAADpAAC/AADQAADGAADlAADLAADfAADsAAD/5QD/GwD/2QD/rQD/KQD/CAD/zAD/RAD/egD/VQD/DgD/MQD5AAD/ugD/NwD/ZAD/bQD/owD/twCFT7nCAAAAGHRSTlMAucuvwth7VS/NC+QbZti7n2ogneih6MMYTYl4AAAAxUlEQVQY03XR2Q6CMBAF0JaiKKCIK8W2lH1RWdz//8usC6Km3mSeTjKT3AFgai/UXk+Bs7420MEz5kgBEEcsppTGQYQ5nysQIdXgPATYdbqsacyCgNG9K2DtSPINTfoHylMHfgsbMdtcAulheyXJrqh/wdlcyD152gJ/38gIyap2lddBQRKSORIo86JKjhJoxOzOEnik/gdfN/ZUFCea+2wzFsBDQ0UIDpe+H+IoYowFOPQsoIzM13f0gdafWMPxeDWxp+AGlq0p9Lx3jrIAAAAASUVORK5CYII=' },
    tr: { name: 'Türkçe', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA7VBMVEVHcEzEESG1CRa0ChWvDhamBAvEECDCDyC5CRS3CRS1CROzChWuDRqjBQu3CRK2CROkBAulBQzGEyauBg+wBw+fAgriCRXlDBzgCBPdBxDkChfkCxnfCBPeBxLjCRbmDh/bBQ/oESXTBg/nECK/DBnFDyDJBg/gDh7YBxOtBQzeCRbPCRXoOEPZECPjEiOyBg68CBO4BxH///+nBAuhAwntZG3mGin86Onzj5b0oafdDBvCBQ3lIy7rT1r3vcH1rbH++vrxh47pQ0zODR3VDB26BA3lKzXrSVT1rLD97/DxeIL5yc3yjpbtc3rMECNJEC2YAAAAFnRSTlMAn3tVHb7VvMiv6C8L2ORmn89ryrdqaMBsOwAAARZJREFUGBkFwcFOU0EUANAz19v3oEWsVGQnGmOMrvj/v3DrQgwQCUFCG6SdtqPjOUUePw6dsivloPwBcrYt47svl3DWXXW//vXQh4+9lE+HTwgNdb6Y3uJv/BsThIZquZR6qicSYvHmcfHzHqlLFYFYnK776vBCpi5rFaRttLh9ccX27KFLlWAXXdMnVzIffn/OrJWQBF7tR6n3k+HDORGZZSeod5MZXc7XZSukwjQsmN597Zn1+2ZYh1RaI5E/3q/On+bL/fW1VDSII2l/Oe8vX8dKpqIxUi52S1kRpEJjFCeJrASp0DBCFvN6umeyGVbZMEJKQ7nZpFnfnM+Ht2v3nE5vZt/KwfjcgKNe+/HzUVNnk8f2H8+XcermJvJ/AAAAAElFTkSuQmCC' },
    el: { name: 'Ελληνική', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABCFBMVEVHcEwFNnIJSIgUYZ0SX5wGOHYVV5QQV5UKTIwKSIgQWZYFOHUOT4sKS4wNUoCCpcDY2NhFgKwGOnoSXZkGP3sPV5QFNHAAMGj///8OYbEJT6AWabIacblTj8f4+vwKTpNTisLb5vMQZbOGrNILWKoMVKYNW6z9/v4MXq/09vgPWZ0ye79sn86Ls9nI3O4wdLkGQ4/U4vAGP4QRX6Xr8viOuN0UZ6V+pdCXttjj6/REhMG/w8a0zufr7/O80+mlwd+pyOREebicvN4+caoPXZuwyuQ5gcBjmczH1+oHOnpDf74KSYnR0tMya52vtbwFM2+luMd/nrktVYYlYarX4OpuiKV7kKiiqbJ5a3b5AAAAGHRSTlMAvubUutUcbMqxpXIvwQuhw9edVVXooSDCC1ESAAABWElEQVQY00WR15KCYAxGYwfb9t1fOiIiXYqCoGLvZfu+/5ssyJZzk5l8MyeZBKBYurq+yeXy5dJdtQ4pxRIG+X5fGHEk2XechaI8YPkyXsuy7B76FNVDNEWpxkRfr0jHURTFCfQwDbTVKkAXZN6y3Lic4CgYTNLhqWCtT4wBgyTX8Hd7ODBIRsZwODSbzUZMp9Nut1riEZ41NZ7RbKqIsZa6xu1Mc7eevYewIMlLQI0HEvpj8JEEOuISS6eh0p4fLSNfmxI2KCQ9RuNJ1PNo86JviaJIzD/hZfQvkPjxTBAEf+jKIRysmRao5o7T9KXF/I7wX2F+WTGVtERyynHc9I3oboGlZ4YrScxgE3mc2SYSxKl3glBG0siyeDmVuDzPx3vLXxAKgUOwMcqc9qJNfBI02gjzM8QXztZwHMeydkw3wba35wxgpeLPd+rV+8ptplAoZB4rT/ANDlZAOcqgMTQAAAAASUVORK5CYII=' },
    bg: { name: 'Български', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA21BMVEVHcEyYFQqVEgfT09PU1NTX19eoHA2bFQmfFwvU1NTT09OkGwuXFAimGgzW1tbJycnV1dWLFwDS0tLPz8/////LGwwAmnTSIQ8AkWjUJBDOHg0AlGwBnXcAmHAAjWX39/cFh2PWKBLW1tYAimIAn3mOPicAg164Fwq/Hg2rOyMIlm8AaErx8fGvIA7o6OjMzMzE596tGArt7e2UEQfg8u1dvKOjFwrBGAq24tZPbEyr39JWWz2b1MWDUjYbe1a1Khfg4OCbEwh6yLQwrIzR6+QWqYeiw7t4JRWOraQccu1YAAAAFHRSTlMAI75vu9XA0qenyF1y5icTVQvo5PRfe7EAAADxSURBVBjTfZHHQoNQFAUvvaTZ6Aj4gMREIJAEYnqx/v8XeSEoysJZzpzdAegzksxxHCsxV/0BXBgwMrDkmMyiaJYkR0LIjcxKEns7JVMg7l2DWw6SJHLdVmgW/4dFul4/p4s/4RPe87cgCGxbVe2X/LzFwWu6zSdP4Nm1v0cmlmXpuu44QwxqW6P3q1D7Ul/mvu9hGKp2e+57VfBWuzES7jarvVNq9PvNB4QPJQaiIYdxiByU5QniX1rTTERBlnOIjcab3/4SDPOxQvnRijLCEGc9XhR5oVcURZaNSrLTnAa+Q9XvXFOdrkgLgkCLXQq+AGkKMMIf3IxhAAAAAElFTkSuQmCC' },
    ru: { name: 'Русский', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA3lBMVEVHcEycGRHS0tKYGhGdGRGeGhKiHBTU1NSbGRHT09PV1dXT09PW1tbJycmcGxLV1dWLFxfLNxv////LIBUAN6TSKBsAQ6zULB4ANKHQJRkAOqcAQKoAMJwAPakAMp7OIhcALZbo6er5+fnIHRO3GhLw8PC+HxXY2NiELEcIRqyvIxuYJzytHRSkGhHEJBjS0tLLy8uuw+TL1+2+zOiqLzqdsdQMPpQAOpAAInT29vaYFQ6SEw1FKmteNGrd5fMbLom1KS5hh8cAJXng4OBVfMR6mNEwYbgWV7Z3GSSOmbGXYNulAAAAEXRSTlMAbrYj36fM3L3EpG8nE1VVC6HElr8AAADwSURBVBjTddBBSwJRGIXh95s5M45wFalExCIQwoLW/f8/0DZqkxAFiYiGllbe77aYmtp0VoeHszpGSCk5fFamaGsA6LirPTq+F7Bn/Fhxm71Xu5aPMZsc3NGkl7MHFAdbMft1Vj9lQMY/EXD56mDLl78+VDecPbCAgsGJ28pT2FgWntt2ta45gwgfIChdY7Gg9poRJQ5vsmZeMyWOQBQ0829GgBi15oGw2cZ+yqfUfhqDnS8BcEB7TeZE8jQ7PFLWMIgpbIAe/HUoGzfhDNkB1VOomR44op/dKJK7X0Dq7ADaHbumtLz5vGtFVUpVYTlff7RT0PJp9OQAAAAASUVORK5CYII=' },
    he: { name: 'עברית', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA/FBMVEVHcEzBwcHX19fX19fW1tbGxsbIyMjPz8/Nzc3Pz8/X19e+vr7MzMy+vr7X19e6urrIyMjR0dG+vr6/v7+9vb25ubnJycn///8BN7cAKaf3+PnU1NT19fUCPLoCRb+0w+AAMbEANLQATMIALa2BndycseLy9Pro7PdTe9C9zOwASMHHx8fc3+WUquB2k9RZd8gyW8E1YsbExMTX2dyoueUAQL3Hz+DNztBGb8tujNSmsdKEl7yxvdVghtT5+/3Gy9je5fUAJ5OdrdGlvuiKpNm+vr5DZMDF0e4oZMqqtdMAHHokS7aborcAMZcMVMEARKUUU8Rue6MARqe/xtrkioA+AAAAF3RSTlMAHNi7ymeytch2n79VnyAL5ubZz9a7L3PDtEgAAAEgSURBVBjTZZHXdoJAEEDHCliiprgIKsZQFqQqoVixazT9//8layDGc7yP9848zBmAG6aQTaezmQJTqlcgJpWjITPQBwLB0/UBz9eyFEXRNZ8/wtjcdbtdTdPaH8FElMae5wmL8DCHr0QTngktAsuynTm8v+HVUlWXkjjZtRP9yG5GMJLRH5GibF1DFCVVbvaA52IrRxw2zzMXYeo42AmNZL/ZPwckYSRjC12HAE9R4F4HxZg4gW1Pk7D+30AoxJzOXQRZlUTRcLdKpJxnlE8YOb8nETot2zINVxUkc9N4gVc29h3C04nGiTkJdrgQZrPv/cq0bDbWjYN1hAXvV6l8Pk9X+z2f98fD4XA/660fgM6lku9U6iWmXLy7vS+WifsBICk4Pf7GrHcAAAAASUVORK5CYII=' },
    ar: { name: 'العربية', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA5FBMVEVHcEwCWjoAMRkBVTYAOx8AQCQCWjsERiwAMRkBTjACRykAMRoCSy0AQycNRiMARCYALBYBPiICWToCWzwCWjsDVDYANh4DYkMBTzAAOiAAQSQARCQARiYAVDEAUS4ATCoASikAYD0AUi8ATywAYj8AWjcAWDUAVjMATisAPSAAZEAAXDkAXjsASSgAOh4AQSNPinFAe2AARycAZkIAaUUAMxoAQCJil4FWjXZqm4YANx0ALRcda0svd1o/f2Moak0MWzkZXj82fF9cknxJhmw2cFZHgGYcYkMUZ0Z1pJGIrp6bva+64ajlAAAAG3RSTlMAc3LHu8qfHdW8L5+vZgvkv6/P19lVVbvo6P59KGSyAAABOklEQVQYGQXBzW7UMBSA0e9OfO1MfiZokqFUAja8/+Mg1A2bSixS2qoNYzeOM5dzKsLNc27r03a7cFwBIDQmdw2VJ+/tKklLfvIVu+8ZXTMCBh8U16z1EAXdaIJrwUjknRbz2Y5C1MLizCDlezR3Dw5BIlo0NS4b5H0Jp0McQruJ8FhUGzlIJu/tKDfdRl629/VdVJNSTcX21jjEw8K5T01tuUqyXA6x3VvLOmiZPl7/dPm5T0l6w6m1lmV+iihv5e44ZKRXkO/BZxEiWlCUJJyZR+9UsgjxB78VJSG9zkaw6qRI3HTY7/eg+q2/6WxMyTuJTVTKo5IQPvkvv4wpZO/6a9Siqgmh17fZYAqL4rTIPryywmeYMSbCQod8NbteexaZLt0/2EC7zfNTtM4rAJxK9/e4Oqi3pOt/2cKYlA4+M/AAAAAASUVORK5CYII=' },
    hi: { name: 'हिन्दी', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABJlBMVEVHcEzTZCfXaisBQR/QVx0APh0ARiQDUSkDTijTYiXXaSzRWyDZbzABQR/QWyB5UiPQZCsCTigCRCEDVS3VZicDSCTUYiYAPBr///8DZzYCYzICVyoCXi8CWSz/dCv/ayL/eC8Dazr/biYCWy7/Zx8BTiUBUif/ZB3/cSj/ezPucy4BSSPNUBf4+Pj39fTYbC31Xxw1g1xRkXD/oXP4eTHpYiABPx1aWLKlpNXT09P/h07/fj21tNzNzOjIx+X/mmU6i2Tl49vV1dXdZibjbizTYCNlpIbFxcXCwsLwaCT/kFnDw+GQj8vAvN4BOxvk7eiTwasgckgfa0PVglP4xqo4e1yWtqUpXEHGxsb/v6THbkfV1euihatvfquBr534sJGndI1TcZNlTMi3AAAAGHRSTlMAb9XVx74jx7K5n+a/n68LHeZ7ZlVVL2pRPtAAAAABEklEQVQYGQXBu27TUAAA0HOd6wd2kAMqELJVKbDBVCFW/oFv5Q+QkMrGwoKYABGUkoJi+zqxOWdhNdTlKYSqOF0s4wCshhiW20ffwWaW+TDkuWN5SXiVl3sdE+r0wm+M3b1TZK9josYXZ3ILIjoTNYkzcgtEuk3+z7I5/HBGzgIv41VIX4HrNs6fn/y5fTgPz39O4e1uBzwbi3a+ATx+mnUAYzH8ursCkAGI95lPACEDcAhFPm4BhDdVe0wH7d3FenHafwJelyG8u4GegOz6W2C+/NiswnaiR0CGMpk084Oor3oCMpTSRMM6Jn3IyoRiKCUTDYU4Zc3uGJjrTSVVkGvW70O5/JuAtmvPYz+RVfVt+g8lxGQoaVIqZwAAAABJRU5ErkJggg==' },
    zh: { name: '中文', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAABCFBMVEVHcEy+FyC4GybBGSGuDhTMKTO+GyGuIyO+GB++Fh7AFh2+Fx6sDRKsDhPKJjHLJzGwERfJIy7FHSfJJC20Dxi1Ehi3EhnKJjGrDRLNKzeoDBHsFh7uGyTvHSbtGSHsGCDqFBvvHyntGiLpEhnuHCXwIy21EBbvISvuGiPwJS/vIiziFRy9ExrxKzGtDBLwJyrGHSfwJzHbHCXfERjCFx/ySCzWFR3jGCDWEBfFERjhKjXsLzjOKDTpJC7mHynJISvOERfqKDTyOy/oGSLWIy7pISv6uxDKJC/nHCTsWynzZRzwMCT2khT0cxvzUiL4oBXxQSv7ygz+8gPhUiX+/gD2gx/4nhn5rBam0e8ZAAAAG3RSTlMArx3m1b4vC7fByWa7n5/Ye3vKVVXoys/Da2o3CShBAAABGUlEQVQY01XR13KCQBSA4aXZS3oDBZQFERCIEDCiIqiJ6T3v/ybZZXd0ci6/nzmcmQWAvWwJ7fa50Do8LpUBGbZeA0KS3KLZfq5WC8/jjioMU+WCwAbJdLoNHScMfd+E6/k1nijPcch+N9+O77y6EA4NVVU7mjSIcPj5+gh908xcwh1J6nVRuFtm75s3E7ovhoFZw96NdBRCtAdC48klPEAuWzpYLNEaOHx+IFuwy7KIw8xEP1Xdx/3nskhCcQtl6jh4s8L/saiMUVgb9JaCiSvjEfDm6n45ZaWPQjCnp9MthRfhXtvdQhg5CXl0g8eylJ33YxQCm6syTOXsVNftSZrGcZxO9FED1OosfZ1y6eSg2eB5/qJ5xYI/qNI+NoPeFOgAAAAASUVORK5CYII=' },
    ja: { name: '日本語', flag: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAASCAMAAAB2Mu6sAAAA2FBMVEVHcEzT09PX19fKysrFxcXGxsbBwcHX19fOzs7Q0NDX19fIyMjDw8O+vr6+vr67u7vY2NjS0tLPz8/V1dXR0dHJycnZ2dnZ2dnPz8/KysrDw8OioqL///+2ACe9AC67ACu+ADG5ACn4+Pj5+fnU1NTAADT29vbGxsb89vjp6enr6+vZ2dnv7+/Pz8/09PTl5eXBwcHy8vLR0dH+/v7Ly8u9vb3IOVnX19fLL1jDI0n78vTf39/OP2PPVXDkoa/jlKj9+vvXaoW/Ez345+vGK0/hiqD24ebbg5aT6YYbAAAAHHRSTlMAuZ97tWcc1bDKIObN2J+/w+jBVQsva7vkwFULb+/lYwAAAO1JREFUGNNt0dl2gjAQgOGoKOBGtWq3hEUDGImgFZHFfanv/0YGorQHO1dz/u8qEwDqg/KLKIqlcuW13wN8alUZvK0SQumcTrzEwbgjlySp+z7FPli5MJ/FcD4hnkfoyGIwhP/MH4gPRzO87J9gHJqmqevhiYNrA8xhl2ZdVYNFAdZZVjVtm4OVbRHPmrEpwJpnwwg4zB6wU7OM0OYB3xzGZy3NCG0LAH+iNKOAv8RdgukdYHyN0PEQwydIb5VvGYwoOxy7nPXbIWWA/caHJAjNhm372EkIIZ7jLxUgV2v33/nqf1baQrPVUtqs3QCbMTZF1U4QtwAAAABJRU5ErkJggg==' },
  };
  const LANG_ORDER = ['es', 'cs', 'da', 'de', 'et', 'en', 'fr', 'ga', 'hr', 'it', 'lv', 'lt', 'hu', 'mt', 'nl', 'no', 'pl', 'pt', 'ro', 'sk', 'sl', 'fi', 'sv', 'vi', 'tr', 'el', 'bg', 'ru', 'he', 'ar', 'hi', 'zh', 'ja'];
  function flagImg(code, size) {
    const l = LANGS[code]; if (!l || !l.flag) return '';
    const s = size || 18, h = Math.round(s * 3 / 4);
    return '<img class="gx-flag" src="' + l.flag + '" width="' + s + '" height="' + h + '" alt="" loading="lazy">';
  }

  /* Diccionario ES -> EN. Claves normalizadas (espacios simples, trim). */
  const DICT = {
    /* Navegación / header */
    'Inicio': 'Home', 'Catálogo': 'Catalog', 'Servicios': 'Services', 'Nosotros': 'About us', 'Contacto': 'Contact',
    'Todo el catálogo': 'Full catalog', 'Servicios técnicos': 'Technical services', 'Sobre GALAX': 'About GALAX',
    'Mi cuenta': 'My account', 'Mi cuenta / ingresar': 'My account / sign in', 'Acceso de equipo': 'Team access',
    'Favoritos': 'Favorites', 'Carrito': 'Cart', 'Carrito de compras': 'Shopping cart', 'Mis pedidos': 'My orders',
    'Buscar': 'Search', 'Buscar en el catálogo': 'Search the catalog', 'Buscar productos': 'Search products',
    'Abrir menú': 'Open menu', 'Cerrar menú': 'Close menu', 'Cerrar': 'Close', 'Menú': 'Menu',
    'Venta y servicio técnico en Perú': 'Sales and technical service in Peru', 'Catálogo con stock real': 'Catalog with real stock',
    'WhatsApp': 'WhatsApp', 'Servicio técnico': 'Technical service', 'Airi · asistente IA': 'Airi · AI assistant',
    'Hablar con Airi': 'Talk to Airi', 'Grupo oficial': 'Official group', 'Ingresar': 'Sign in', 'Crear cuenta': 'Create account',
    'Iniciar sesión': 'Sign in', 'Cerrar sesión': 'Sign out', 'Recuperar': 'Recover', 'Panel': 'Dashboard',
    /* Menú lateral */
    'Menú de GALAX PC REPAIR': 'GALAX PC REPAIR menu', 'Tienda, cuenta, servicio técnico y políticas en un solo lugar.': 'Store, account, technical service and policies in one place.',
    'Tienda': 'Store', 'Tu cuenta': 'Your account', 'Información': 'Information', 'Políticas': 'Policies', 'Preferencias': 'Preferences',
    'Todos los productos': 'All products', 'Solicitar diagnóstico': 'Request diagnosis', 'Sobre nosotros': 'About us',
    'Contacto y WhatsApp': 'Contact and WhatsApp', 'Métodos de pago': 'Payment methods', 'Acerca de GALAX PC REPAIR': 'About GALAX PC REPAIR',
    'Soporte': 'Support', 'Términos y condiciones': 'Terms and conditions', 'Política de privacidad': 'Privacy policy',
    'Cambios y devoluciones': 'Returns and exchanges', 'Política de envíos': 'Shipping policy', 'Cookies': 'Cookies',
    'Efectos festivos': 'Festive effects', 'Reducir movimiento': 'Reduce motion', 'Configurar cookies': 'Cookie settings',
    'Ayuda y soporte': 'Help and support', '¿Necesitas ayuda ahora?': 'Need help now?',
    'El grupo oficial de WhatsApp está fuera del menú, siempre visible. Airi también puede ayudarte con el catálogo real.': 'The official WhatsApp group is outside the menu, always visible. Airi can also help you with the real catalog.',
    /* Botones comunes */
    'Añadir al carrito': 'Add to cart', 'Agregar al carrito': 'Add to cart', 'Comprar ahora': 'Buy now', 'Ver catálogo': 'View catalog',
    'Ver todo': 'View all', 'Ver detalle': 'View details', 'Ocultar detalle': 'Hide details', 'Seguir comprando': 'Keep shopping',
    'Finalizar compra': 'Checkout', 'Vaciar': 'Clear', 'Limpiar': 'Clear', 'Limpiar filtros': 'Clear filters', 'Aplicar precio': 'Apply price',
    'Anterior': 'Previous', 'Siguiente': 'Next', 'Primera página': 'First page', 'Última página': 'Last page', 'Página': 'Page',
    'de': 'of', 'Descargar recibo PNG': 'Download PNG receipt', 'Coordinar por WhatsApp': 'Coordinate via WhatsApp',
    'Consultar': 'Ask', 'Consultar por WhatsApp': 'Ask via WhatsApp', 'Consultar disponibilidad': 'Check availability',
    'Guardar datos': 'Save data', 'Enviar pedido (pendiente de pago)': 'Send order (payment pending)', 'Enviar pedido': 'Send order',
    'Preparar mensaje de WhatsApp': 'Prepare WhatsApp message', 'Otros canales': 'Other channels', 'Volver a la tienda': 'Back to store',
    'Ir a mi cuenta': 'Go to my account', 'Ver mi cuenta': 'View my account', 'Seguir explorando': 'Keep exploring',
    'Ver ficha': 'View product', 'Añadir': 'Add', 'Quitar': 'Remove', 'Eliminar': 'Delete', 'Editar': 'Edit', 'Actualizar': 'Refresh',
    'Exportar CSV': 'Export CSV', 'Sí, vaciar': 'Yes, clear', 'Sí, borrar': 'Yes, delete', 'Cancelar': 'Cancel', 'Aceptar': 'OK',
    'Confirmar': 'Confirm', 'Enviar': 'Send', 'Copiar': 'Copy', 'Descargar': 'Download', 'Ver pedido': 'View order',
    /* Estados / stock */
    'Agotado': 'Out of stock', 'Disponible': 'Available', 'Últimas unidades': 'Last units', 'Stock disponible': 'Stock available',
    'Foto real': 'Real photo', 'Foto real del producto': 'Real product photo', 'Imagen referencial': 'Reference image', 'Referencial': 'Reference',
    'Nuevo': 'New', 'Precio': 'Price', 'Precio en soles': 'Price in soles', 'Incluye IGV cuando corresponde': 'Includes VAT when applicable',
    'Se valida al crear el pedido': 'Validated when creating the order', 'Se valida al confirmar': 'Validated on confirmation',
    /* Carrito / checkout */
    'Tu carrito': 'Your cart', 'Tu carrito está vacío': 'Your cart is empty', 'Explora el catálogo con stock real y agrega el equipo que buscas.': 'Browse the catalog with real stock and add the gear you need.',
    'Productos': 'Products', 'Resumen': 'Summary', 'Subtotal': 'Subtotal', 'Descuentos': 'Discounts', 'Envío': 'Shipping',
    'Total referencial': 'Reference total', 'Total': 'Total', 'Envío Lima': 'Lima shipping', 'Recojo en taller': 'Workshop pickup',
    'Envío provincia (por cotizar)': 'Province shipping (to quote)', 'Por cotizar': 'To quote', 'Se calcula en el checkout': 'Calculated at checkout',
    'Sin costo de envío': 'No shipping cost', 'Envío en Lima — S/ 12': 'Lima shipping — S/ 12', 'Recojo en el taller — sin costo de envío': 'Workshop pickup — no shipping cost',
    'Provincia — envío por cotizar': 'Province — shipping to quote', 'Datos de contacto': 'Contact details', 'Entrega': 'Delivery',
    'Forma de pago': 'Payment method', 'Completar pedido': 'Complete order', 'Carrito': 'Cart', 'Checkout': 'Checkout', 'Confirmación': 'Confirmation',
    'Nombre y apellidos': 'Full name', 'WhatsApp / teléfono': 'WhatsApp / phone', 'Correo electrónico': 'Email', 'Documento (opcional)': 'Document (optional)',
    'Notas del pedido': 'Order notes', 'Dirección de entrega': 'Delivery address', 'Ciudad / distrito': 'City / district', 'Departamento': 'Department',
    'Yape': 'Yape', 'Plin': 'Plin', 'Transferencia bancaria': 'Bank transfer', 'Tarjeta Visa / Mastercard': 'Visa / Mastercard',
    'He revisado el pedido y acepto que las imágenes referenciales no garantizan el acabado exacto, que el stock se valida al confirmar y que este recibo no es una factura SUNAT.': 'I have reviewed the order and accept that reference images do not guarantee the exact finish, that stock is validated on confirmation, and that this receipt is not a SUNAT invoice.',
    'No se procesa ningún pago automáticamente. Yape, Plin y transferencia quedan pendientes de confirmación.': 'No payment is processed automatically. Yape, Plin and transfer remain pending confirmation.',
    'Tu pedido': 'Your order', 'Qué pasa después': 'What happens next', 'Recibes un código de pedido y el recibo PNG.': 'You receive an order code and the PNG receipt.',
    'Coordinamos stock y pago por WhatsApp.': 'We coordinate stock and payment via WhatsApp.', 'El pedido se marca confirmado solo cuando el equipo verifica el pago.': 'The order is marked confirmed only when the team verifies payment.',
    'Pedido registrado': 'Order registered', 'Gracias': 'Thank you', 'Tu pedido quedó': 'Your order is', 'pendiente de confirmación de stock y pago': 'pending stock and payment confirmation',
    'No se ha cobrado nada automáticamente.': 'Nothing has been charged automatically.', 'Estado': 'Status', 'Pago': 'Payment', 'Entrega': 'Delivery',
    'Pendiente': 'Pending', 'Confirmado': 'Confirmed', 'Pagado': 'Paid', 'Enviado': 'Shipped', 'Entregado': 'Delivered', 'Cancelado': 'Cancelled', 'Rechazado': 'Rejected',
    'El recibo PNG es un comprobante comercial interno, no una factura electrónica SUNAT.': 'The PNG receipt is an internal commercial proof, not a SUNAT electronic invoice.',
    'Coordinar': 'Coordinate', 'Ver detalle': 'View details', 'Recibo PNG': 'PNG receipt', 'productos': 'products', 'líneas': 'lines',
    /* Cuenta */
    'Mi cuenta': 'My account', 'Accede a tu cuenta GALAX PC REPAIR, revisa tus pedidos y descarga tus recibos, o guarda tu perfil en este dispositivo.': 'Access your GALAX PC REPAIR account, review your orders and download receipts, or save your profile on this device.',
    'Consulta tus pedidos, descarga tus recibos y administra tus datos. La cuenta en la nube se habilita cuando Supabase está configurado.': 'Check your orders, download receipts and manage your data. The cloud account is enabled when Supabase is configured.',
    'Mis datos': 'My details', 'Favoritos': 'Favorites', 'Seguridad': 'Security', 'Perfil': 'Profile', 'Pedidos': 'Orders',
    'Aún no hay pedidos': 'No orders yet', 'Cuando completes un pedido, aparecerá aquí con su recibo descargable.': 'When you complete an order, it will appear here with a downloadable receipt.',
    'Los pedidos locales se guardan en este navegador. Los pedidos con Supabase solo se muestran a la cuenta dueña.': 'Local orders are stored in this browser. Supabase orders are only shown to the owner account.',
    'Nombre y apellidos': 'Full name', 'Correo': 'Email', 'Dirección de entrega': 'Delivery address', 'Guardar datos': 'Save data',
    'Perfil actualizado en tu cuenta y en este dispositivo.': 'Profile updated in your account and on this device.', 'Datos guardados en este dispositivo.': 'Data saved on this device.',
    'Cuenta Supabase conectada': 'Supabase account connected', 'Perfil de este dispositivo': 'This device profile',
    /* Servicios */
    'Servicio técnico': 'Technical service', 'Diagnóstico, reparación y mantenimiento. Cada caso se evalúa antes de cotizar; no publicamos precios de servicio que no estén confirmados.': 'Diagnosis, repair and maintenance. Each case is evaluated before quoting; we do not publish unconfirmed service prices.',
    'Servicios disponibles': 'Available services', 'Solicitar diagnóstico': 'Request diagnosis', 'Cómo trabajamos': 'How we work', 'De la consulta al equipo funcionando': 'From inquiry to working device',
    'Cuéntanos el problema': 'Tell us the problem', 'Evaluación': 'Evaluation', 'Cotización': 'Quote', 'Reparación y prueba': 'Repair and testing', 'Entrega y seguimiento': 'Delivery and follow-up',
    'Alcance': 'Scope', 'Qué podemos revisar': 'What we can check', 'Importante': 'Important', 'No prometemos recuperar datos ni reparar todos los equipos.': 'We do not promise data recovery or repairing every device.',
    'Cuéntanos qué pasa con tu equipo': 'Tell us what is wrong with your device', 'El formulario prepara un mensaje de WhatsApp con tus datos. No se envía ni se guarda en un servidor desde esta página.': 'The form prepares a WhatsApp message with your data. It is not sent or stored on a server from this page.',
    'Tipo de equipo': 'Device type', 'Servicio de interés': 'Service of interest', 'Describe la falla': 'Describe the fault', 'No estoy seguro': 'Not sure',
    'Acepto que mis datos se usen para responder esta solicitud por WhatsApp.': 'I accept that my data is used to respond to this request via WhatsApp.',
    'Antes de escribir': 'Before writing', 'Datos útiles': 'Useful data', 'No envíes contraseñas ni datos de tarjeta por chat.': 'Do not send passwords or card data via chat.',
    'Dudas frecuentes': 'Frequently asked questions', 'Sobre el servicio técnico': 'About technical service',
    /* Filtros catálogo */
    'Filtros': 'Filters', 'Categoría': 'Category', 'Marca': 'Brand', 'Precio (S/)': 'Price (S/)', 'Disponibilidad': 'Availability',
    'Solo con stock': 'In stock only', 'Solo con foto real': 'Real photo only', 'Relevancia': 'Relevance', 'Menor precio': 'Lowest price', 'Mayor precio': 'Highest price',
    'Nombre A–Z': 'Name A–Z', 'Novedades': 'Newest', 'Mayor stock': 'Highest stock', 'Cargando catálogo…': 'Loading catalog…',
    'Sin resultados': 'No results', 'No encontramos productos con esos filtros. Prueba con otra marca, presupuesto o búsqueda.': 'We found no products with those filters. Try another brand, budget or search.',
    'Búsqueda': 'Search', 'Con stock': 'In stock', 'Foto real': 'Real photo', 'Limpiar todo': 'Clear all',
    'producto': 'product', 'productos': 'products', 'para': 'for', 'página': 'page', 'de': 'of',
    /* Producto */
    'Producto': 'Product', 'Ficha de producto del catálogo GALAX PC REPAIR. Precio en soles, stock y especificaciones registradas.': 'Product sheet from the GALAX PC REPAIR catalog. Price in soles, stock and registered specifications.',
    'Código': 'Code', 'Marca': 'Brand', 'Categoría': 'Category', 'Descripción y condiciones': 'Description and conditions', 'Pagos y comprobante': 'Payments and receipt',
    'Envíos, recojo y garantía': 'Shipping, pickup and warranty', 'Importante': 'Important', 'las imágenes referenciales son ilustraciones de categoría; no garantizan el color o acabado exacto.': 'reference images are category illustrations; they do not guarantee exact color or finish.',
    'Las fotos reales están marcadas. El stock mostrado se valida nuevamente al crear el pedido.': 'Real photos are marked. The shown stock is validated again when creating the order.',
    'También te puede interesar': 'You may also like', 'Misma categoría': 'Same category', 'Ver catálogo': 'View catalog',
    'Producto no encontrado': 'Product not found', 'El código no existe en el catálogo publicado o el producto ya no está disponible.': 'The code does not exist in the published catalog or the product is no longer available.',
    /* Footer */
    'Venta de computadoras, laptops y componentes; reparación y soporte técnico. La tienda conserva el catálogo real y la identidad del proyecto original.': 'Sales of computers, laptops and components; repair and technical support. The store keeps the real catalog and the original project identity.',
    'Atención': 'Support', 'Atención online': 'Online support', 'Lima, Perú': 'Lima, Peru', 'Atención online y coordinación de servicio técnico': 'Online support and technical service coordination',
    'Coordinación de citas por WhatsApp': 'Appointment coordination via WhatsApp', 'Lima, Perú · envíos coordinados': 'Lima, Peru · coordinated shipping',
    'Yape': 'Yape', 'Plin': 'Plin', 'Transferencia': 'Transfer', 'Tarjeta*': 'Card*', '*Tarjeta sujeta a habilitación de la pasarela oficial. El recibo PNG es un comprobante interno, no una factura SUNAT.': '*Card subject to official gateway enablement. The PNG receipt is an internal proof, not a SUNAT invoice.',
    'Aviso legal': 'Legal notice', 'Privacidad': 'Privacy', 'Libro de reclamaciones': 'Complaints book', 'Configuración': 'Settings',
    'Precios en soles peruanos (PEN). Imágenes referenciales señaladas como tales.': 'Prices in Peruvian soles (PEN). Reference images marked as such.',
    'TECNOLOGÍA & SERVICIO': 'TECHNOLOGY & SERVICE', 'Tecnología que funciona. Servicio en el que confía.': 'Technology that works. Service you can trust.',
    /* Configuración */
    'Preferencias del dispositivo': 'Device preferences', 'Accesibilidad': 'Accessibility', 'Datos locales': 'Local data', 'Asistente Airi': 'Airi assistant',
    'Borrar datos locales': 'Clear local data', 'Se borrarán carrito, favoritos, perfil y pedidos guardados en este navegador.': 'Cart, favorites, profile and orders saved in this browser will be cleared.',
    'Historial de Airi borrado.': 'Airi history cleared.', 'Airi intentará leer sus respuestas en voz alta.': 'Airi will try to read its responses aloud.', 'Lectura en voz alta desactivada.': 'Voice reading disabled.',
    /* Contacto */
    'Contacto': 'Contact', 'Canales de atención': 'Support channels', 'Este sitio no publica correo, teléfono fijo ni dirección no verificados.': 'This site does not publish unverified email, landline or address.',
    'El único canal público confirmado es el WhatsApp': 'The only confirmed public channel is WhatsApp', 'Escríbenos': 'Write to us',
    'Motivo de contacto': 'Contact reason', 'Tu consulta': 'Your inquiry', 'Se abrirá WhatsApp con tu mensaje preparado. Recuerda enviarlo desde la aplicación.': 'WhatsApp will open with your prepared message. Remember to send it from the app.',
    /* Legal */
    'Aviso legal': 'Legal notice', 'Política de privacidad': 'Privacy policy', 'Libro de reclamaciones': 'Complaints book', 'Términos y condiciones': 'Terms and conditions',
    'Última actualización': 'Last updated', 'Responsable': 'Controller', 'Finalidad': 'Purpose', 'Conservación': 'Retention', 'Tus derechos': 'Your rights',
    'Aceptación': 'Acceptance', 'Modificaciones': 'Changes', 'Reclamaciones': 'Complaints', 'Procedimiento': 'Procedure', 'Plazos': 'Deadlines',
    /* Admin */
    'Panel del equipo': 'Team panel', 'Acceso restringido': 'Restricted access', 'Administración': 'Administration', 'Resumen': 'Summary', 'Pedidos': 'Orders', 'Productos': 'Products', 'Contenido': 'Content', 'Efectos festivos': 'Festive effects', 'Sistema': 'System',
    'Sesión': 'Session', 'Rol': 'Role', 'RLS activo': 'RLS active', 'Ver tienda': 'View store', 'Cargando panel…': 'Loading panel…',
    'Ventas confirmadas': 'Confirmed sales', 'Solo pedidos confirmados/pagados': 'Only confirmed/paid orders', 'Stock bajo': 'Low stock', '≤ 3 unidades': '≤ 3 units',
    'Accesos rápidos': 'Quick access', 'Revisar pedidos': 'Review orders', 'Editar stock y precios': 'Edit stock and prices', 'Editar contenido': 'Edit content',
    'Buenas prácticas': 'Best practices', 'No cambies un pedido a pagado sin verificar la transferencia.': 'Do not mark an order as paid without verifying the transfer.',
    'Los recibos PNG son internos; no son facturas SUNAT.': 'PNG receipts are internal; they are not SUNAT invoices.', 'No publiques datos personales de clientes.': 'Do not publish customer personal data.',
    'Revisa el borrador antes de publicar contenido.': 'Review the draft before publishing content.', 'Estado del pedido': 'Order status', 'Cliente': 'Customer', 'Fecha': 'Date',
    'No hay pedidos en la nube todavía.': 'There are no orders in the cloud yet.', 'Los pedidos hechos en modo local no llegan a este panel hasta que el cliente los coordine o Supabase esté configurado.': 'Local orders do not reach this panel until the customer coordinates them or Supabase is configured.',
    'Código': 'Code', 'Producto': 'Product', 'Precio': 'Price', 'Stock': 'Stock', 'Estado': 'Status', 'Buscar producto': 'Search product',
    /* Airi / misc */
    'Asistente del catálogo real': 'Real catalog assistant', 'Escribe tu consulta…': 'Type your query…', 'Enviar': 'Send', 'Imagen': 'Image', 'Cámara': 'Camera', 'Micrófono': 'Microphone',
    'Escuchar saludo': 'Play greeting', 'Silenciar': 'Mute', 'Limpiar chat': 'Clear chat', 'Cerrar chat': 'Close chat',
    'Hola! Soy Airi, tu chatbot asistente oficial de GALAX PC REPAIR.': 'Hi! I am Airi, your official assistant chatbot for GALAX PC REPAIR.',
    '¿En qué puedo ayudarte hoy?': 'How can I help you today?', 'Escribe un mensaje…': 'Type a message…',
    'Modo local': 'Local mode', 'Supabase no está configurado en este despliegue.': 'Supabase is not configured in this deployment.',
    'El catálogo se muestra desde los datos locales del proyecto.': 'The catalog is shown from the project local data.',
    'Idioma': 'Idioma', 'Español': 'Español', 'English': 'English', 'Cambiar idioma': 'Change language',
    /* Storefront docs (galax_preview.html) */
    'MENÚ': 'MENU', 'Acerca de': 'About', 'Venta · Reparación · Soporte': 'Sales · Repair · Support',
    'Tecnología que funciona. Servicio en el que confía.': 'Technology that works. Service you can trust.',
    'Explorar catálogo': 'Browse catalog', 'Reparar mi equipo': 'Repair my device', 'Ver todos': 'View all',
    'Ver producto': 'View product', 'Añadir al carrito': 'Add to cart', 'Comprar': 'Buy', 'Pedido': 'Order',
    'Mis pedidos': 'My orders', 'Mi cuenta': 'My account', 'Cerrar sesión': 'Sign out', 'Iniciar sesión': 'Sign in',
    'Crear cuenta': 'Create account', 'Recuperar contraseña': 'Recover password', 'Correo electrónico': 'Email',
    'Contraseña': 'Password', 'Confirmar contraseña': 'Confirm password', 'Nombre': 'Name', 'Apellidos': 'Last name',
    'Teléfono': 'Phone', 'Dirección': 'Address', 'Ciudad': 'City', 'Notas': 'Notes', 'Enviar': 'Send',
    'Catálogo': 'Catalog', 'Inicio': 'Home', 'Servicios': 'Services', 'Contacto': 'Contact', 'Soporte': 'Support',
    'Pagos': 'Payments', 'Envíos': 'Shipping', 'Devoluciones': 'Returns', 'Términos': 'Terms', 'Privacidad': 'Privacy',
    'Cookies': 'Cookies', 'Favoritos': 'Favorites', 'Carrito': 'Cart', 'Buscar productos': 'Search products',
    'Todos los productos': 'All products', 'Destacados': 'Featured', 'Novedades': 'New arrivals', 'Ofertas': 'Deals',
    'Precio': 'Price', 'Stock': 'Stock', 'Disponible': 'Available', 'Agotado': 'Out of stock', 'Últimas unidades': 'Last units',
    'Añadir': 'Add', 'Quitar': 'Remove', 'Ver más': 'See more', 'Cargando…': 'Loading…', 'Cargando': 'Loading',
    'Sin resultados': 'No results', 'No encontramos productos': 'We found no products', 'Intentar de nuevo': 'Try again',
    'Error': 'Error', 'Éxito': 'Success', 'Atención': 'Attention', 'Información': 'Information',
    'Aceptar': 'OK', 'Cancelar': 'Cancel', 'Guardar': 'Save', 'Eliminar': 'Delete', 'Editar': 'Edit', 'Cerrar': 'Close',
    'Volver': 'Back', 'Siguiente': 'Next', 'Anterior': 'Previous', 'Finalizar': 'Finish', 'Confirmar': 'Confirm',
    'Descargar': 'Download', 'Imprimir': 'Print', 'Compartir': 'Share', 'Copiar': 'Copy', 'Ver': 'View',
    'Idioma': 'Idioma', 'ES': 'ES', 'EN': 'EN'
  };

  /* Ampliacion: cadenas de la tienda que faltaban (ES -> EN) y patrones con numeros. */
  Object.assign(DICT, {
    'Catálogo completo': 'Full catalog',
    'Precios y stock del inventario real. La disponibilidad se valida antes de confirmar el pedido.': 'Real inventory prices and stock. Availability is validated before confirming the order.',
    'Búsqueda avanzada': 'Advanced search',
    'Búsqueda avanzada con filtros': 'Advanced search with filters',
    'Filtros': 'Filters',
    'Búsqueda': 'Search',
    'Relevancia': 'Relevance',
    'Menor precio': 'Lowest price',
    'Mayor precio': 'Highest price',
    'Nombre A–Z': 'Name A–Z',
    'Novedades': 'Newest',
    'Mayor stock': 'Highest stock',
    'Solo con stock': 'In stock only',
    'Solo con foto real': 'Real photo only',
    'Marca, modelo o código': 'Brand, model or code',
    'Todas las categorías': 'All categories',
    'Buscar productos, marcas, modelos…': 'Search products, brands, models…',
    'Rango de precio': 'Price range',
    'Aplicar precio': 'Apply price',
    'Limpiar filtros': 'Clear filters',
    'Ordenar por': 'Sort by',
    'Disponibilidad': 'Availability',
    'Categorías': 'Categories',
    'Envíos a domicilio': 'Home delivery',
    'Stock y precios reales': 'Real stock and prices',
    'Entrar': 'Sign in',
    'Página': 'Page',
    'Cargando catálogo…': 'Loading catalog…',
    'producto(s) · página # de #': 'product(s) · page # of #',
    '# producto(s) · página # de #': '# product(s) · page # of #',
    'página # de #': 'page # of #'
  });
  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase(); }
  const LOOKUP = {};
  Object.keys(DICT).forEach((k) => { LOOKUP[norm(k)] = DICT[k]; });
  /* Paquetes de traduccion por idioma (nucleo de UI). Si falta una cadena, se usa el diccionario EN y luego el original. */
  const CORE_KEYS = ['home', 'catalog', 'services', 'about', 'contact', 'account', 'favs', 'cart', 'search', 'signIn', 'signOut', 'signUp', 'addCart', 'buyNow', 'viewCatalog', 'next', 'prev', 'cancel', 'ok', 'close', 'available', 'soldOut', 'price', 'total', 'shipping', 'whatsapp', 'menu', 'store', 'prefs', 'checkout'];
  const CORE_ES = ['Inicio', 'Catálogo', 'Servicios', 'Nosotros', 'Contacto', 'Mi cuenta', 'Favoritos', 'Carrito', 'Buscar', 'Iniciar sesión', 'Cerrar sesión', 'Crear cuenta', 'Añadir al carrito', 'Comprar ahora', 'Ver catálogo', 'Siguiente', 'Anterior', 'Cancelar', 'Aceptar', 'Cerrar', 'Disponible', 'Agotado', 'Precio', 'Total', 'Envío', 'WhatsApp', 'Menú', 'Tienda', 'Preferencias', 'Finalizar compra'];
  const PACKS_RAW = {
    cs: ['Domů', 'Katalog', 'Služby', 'O nás', 'Kontakt', 'Můj účet', 'Oblíbené', 'Košík', 'Hledat', 'Přihlásit se', 'Odhlásit se', 'Vytvořit účet', 'Přidat do košíku', 'Koupit nyní', 'Zobrazit katalog', 'Další', 'Předchozí', 'Zrušit', 'OK', 'Zavřít', 'K dispozici', 'Vyprodáno', 'Cena', 'Celkem', 'Doprava', 'WhatsApp', 'Menu', 'Obchod', 'Předvolby', 'Dokončit objednávku'],
    da: ['Hjem', 'Katalog', 'Tjenester', 'Om os', 'Kontakt', 'Min konto', 'Favoritter', 'Kurv', 'Søg', 'Log ind', 'Log ud', 'Opret konto', 'Læg i kurv', 'Køb nu', 'Se katalog', 'Næste', 'Forrige', 'Annuller', 'OK', 'Luk', 'Tilgængelig', 'Udsolgt', 'Pris', 'I alt', 'Levering', 'WhatsApp', 'Menu', 'Butik', 'Indstillinger', 'Gå til kassen'],
    de: ['Startseite', 'Katalog', 'Dienstleistungen', 'Über uns', 'Kontakt', 'Mein Konto', 'Favoriten', 'Warenkorb', 'Suchen', 'Anmelden', 'Abmelden', 'Konto erstellen', 'In den Warenkorb', 'Jetzt kaufen', 'Katalog ansehen', 'Weiter', 'Zurück', 'Abbrechen', 'OK', 'Schließen', 'Verfügbar', 'Ausverkauft', 'Preis', 'Gesamt', 'Versand', 'WhatsApp', 'Menü', 'Shop', 'Einstellungen', 'Zur Kasse'],
    et: ['Avaleht', 'Kataloog', 'Teenused', 'Meist', 'Kontakt', 'Minu konto', 'Lemmikud', 'Ostukorv', 'Otsi', 'Logi sisse', 'Logi välja', 'Loo konto', 'Lisa ostukorvi', 'Osta kohe', 'Vaata kataloogi', 'Järgmine', 'Eelmine', 'Tühista', 'OK', 'Sulge', 'Saadaval', 'Läbi müüdud', 'Hind', 'Kokku', 'Tarne', 'WhatsApp', 'Menüü', 'Pood', 'Eelistused', 'Vormista tellimus'],
    fr: ['Accueil', 'Catalogue', 'Services', 'À propos', 'Contact', 'Mon compte', 'Favoris', 'Panier', 'Rechercher', 'Se connecter', 'Se déconnecter', 'Créer un compte', 'Ajouter au panier', 'Acheter maintenant', 'Voir le catalogue', 'Suivant', 'Précédent', 'Annuler', 'OK', 'Fermer', 'Disponible', 'Épuisé', 'Prix', 'Total', 'Livraison', 'WhatsApp', 'Menu', 'Boutique', 'Préférences', 'Finaliser la commande'],
    ga: ['Baile', 'Catalóg', 'Seirbhísí', 'Fúinn', 'Teagmháil', 'Mo chuntas', 'Ceanáin', 'Cliabhán', 'Cuardaigh', 'Logáil isteach', 'Logáil amach', 'Cruthaigh cuntas', 'Cuir sa chliabhán', 'Ceannaigh anois', 'Féach ar an gcatalóg', 'Ar aghaidh', 'Siar', 'Cealaigh', 'OK', 'Dún', 'Ar fáil', 'Díolta amach', 'Praghas', 'Iomlán', 'Seachadadh', 'WhatsApp', 'Roghchlár', 'Siopa', 'Roghanna', 'Cuir an t-ordú'],
    hr: ['Početna', 'Katalog', 'Usluge', 'O nama', 'Kontakt', 'Moj račun', 'Favoriti', 'Košarica', 'Pretraži', 'Prijavi se', 'Odjavi se', 'Stvori račun', 'Dodaj u košaricu', 'Kupi sada', 'Pogledaj katalog', 'Sljedeće', 'Prethodno', 'Odustani', 'U redu', 'Zatvori', 'Dostupno', 'Rasprodano', 'Cijena', 'Ukupno', 'Dostava', 'WhatsApp', 'Izbornik', 'Trgovina', 'Postavke', 'Dovrši narudžbu'],
    it: ['Home', 'Catalogo', 'Servizi', 'Chi siamo', 'Contatto', 'Il mio account', 'Preferiti', 'Carrello', 'Cerca', 'Accedi', 'Esci', 'Crea account', 'Aggiungi al carrello', 'Compra ora', 'Vedi catalogo', 'Successivo', 'Precedente', 'Annulla', 'OK', 'Chiudi', 'Disponibile', 'Esaurito', 'Prezzo', 'Totale', 'Spedizione', 'WhatsApp', 'Menu', 'Negozio', 'Preferenze', 'Completa l\'ordine'],
    lv: ['Sākums', 'Katalogs', 'Pakalpojumi', 'Par mums', 'Kontakti', 'Mans konts', 'Izlase', 'Grozs', 'Meklēt', 'Pieteikties', 'Izrakstīties', 'Izveidot kontu', 'Pievienot grozam', 'Pirkt tagad', 'Skatīt katalogu', 'Nākamais', 'Iepriekšējais', 'Atcelt', 'OK', 'Aizvērt', 'Pieejams', 'Pārdots', 'Cena', 'Kopā', 'Piegāde', 'WhatsApp', 'Izvēlne', 'Veikals', 'Iestatījumi', 'Pabeigt pasūtījumu'],
    lt: ['Pradžia', 'Katalogas', 'Paslaugos', 'Apie mus', 'Kontaktai', 'Mano paskyra', 'Mėgstami', 'Krepšelis', 'Ieškoti', 'Prisijungti', 'Atsijungti', 'Sukurti paskyrą', 'Įdėti į krepšelį', 'Pirkti dabar', 'Peržiūrėti katalogą', 'Kitas', 'Ankstesnis', 'Atšaukti', 'Gerai', 'Uždaryti', 'Yra', 'Išparduota', 'Kaina', 'Iš viso', 'Pristatymas', 'WhatsApp', 'Meniu', 'Parduotuvė', 'Nustatymai', 'Užbaigti užsakymą'],
    hu: ['Kezdőlap', 'Katalógus', 'Szolgáltatások', 'Rólunk', 'Kapcsolat', 'Fiókom', 'Kedvencek', 'Kosár', 'Keresés', 'Bejelentkezés', 'Kijelentkezés', 'Fiók létrehozása', 'Kosárba', 'Vásárlás most', 'Katalógus megtekintése', 'Következő', 'Előző', 'Mégse', 'OK', 'Bezárás', 'Elérhető', 'Elfogyott', 'Ár', 'Összesen', 'Szállítás', 'WhatsApp', 'Menü', 'Áruház', 'Beállítások', 'Rendelés véglegesítése'],
    mt: ['Bidu', 'Katalgu', 'Servizzi', 'Dwar aħna', 'Kuntatt', 'Il-kont tiegħi', 'Favoriti', 'Basket', 'Fittex', 'Idħol', 'Oħroġ', 'Oħloq kont', 'Żid mal-basket', 'Ixtri issa', 'Ara l-katalgu', 'Li jmiss', 'Preċedenti', 'Ikkanċella', 'OK', 'Agħlaq', 'Disponibbli', 'Mibjugħ kollu', 'Prezz', 'Total', 'Kunsinna', 'WhatsApp', 'Menu', 'Ħanut', 'Preferenzi', 'Ilesti l-ordni'],
    nl: ['Start', 'Catalogus', 'Diensten', 'Over ons', 'Contact', 'Mijn account', 'Favorieten', 'Winkelmand', 'Zoeken', 'Inloggen', 'Uitloggen', 'Account aanmaken', 'In winkelmand', 'Nu kopen', 'Catalogus bekijken', 'Volgende', 'Vorige', 'Annuleren', 'OK', 'Sluiten', 'Beschikbaar', 'Uitverkocht', 'Prijs', 'Totaal', 'Verzending', 'WhatsApp', 'Menu', 'Winkel', 'Voorkeuren', 'Bestelling afronden'],
    no: ['Hjem', 'Katalog', 'Tjenester', 'Om oss', 'Kontakt', 'Min konto', 'Favoritter', 'Handlekurv', 'Søk', 'Logg inn', 'Logg ut', 'Opprett konto', 'Legg i handlekurv', 'Kjøp nå', 'Se katalog', 'Neste', 'Forrige', 'Avbryt', 'OK', 'Lukk', 'Tilgjengelig', 'Utsolgt', 'Pris', 'Totalt', 'Frakt', 'WhatsApp', 'Meny', 'Butikk', 'Innstillinger', 'Fullfør bestilling'],
    pl: ['Strona główna', 'Katalog', 'Usługi', 'O nas', 'Kontakt', 'Moje konto', 'Ulubione', 'Koszyk', 'Szukaj', 'Zaloguj się', 'Wyloguj się', 'Utwórz konto', 'Dodaj do koszyka', 'Kup teraz', 'Zobacz katalog', 'Następny', 'Poprzedni', 'Anuluj', 'OK', 'Zamknij', 'Dostępny', 'Wyprzedane', 'Cena', 'Razem', 'Dostawa', 'WhatsApp', 'Menu', 'Sklep', 'Preferencje', 'Złóż zamówienie'],
    pt: ['Início', 'Catálogo', 'Serviços', 'Sobre nós', 'Contacto', 'Minha conta', 'Favoritos', 'Carrinho', 'Pesquisar', 'Entrar', 'Sair', 'Criar conta', 'Adicionar ao carrinho', 'Comprar agora', 'Ver catálogo', 'Seguinte', 'Anterior', 'Cancelar', 'OK', 'Fechar', 'Disponível', 'Esgotado', 'Preço', 'Total', 'Envio', 'WhatsApp', 'Menu', 'Loja', 'Preferências', 'Finalizar compra'],
    ro: ['Acasă', 'Catalog', 'Servicii', 'Despre noi', 'Contact', 'Contul meu', 'Favorite', 'Coș', 'Caută', 'Autentificare', 'Deconectare', 'Creează cont', 'Adaugă în coș', 'Cumpără acum', 'Vezi catalogul', 'Următorul', 'Anterior', 'Anulează', 'OK', 'Închide', 'Disponibil', 'Epuizat', 'Preț', 'Total', 'Livrare', 'WhatsApp', 'Meniu', 'Magazin', 'Preferințe', 'Finalizează comanda'],
    sk: ['Domov', 'Katalóg', 'Služby', 'O nás', 'Kontakt', 'Môj účet', 'Obľúbené', 'Košík', 'Hľadať', 'Prihlásiť sa', 'Odhlásiť sa', 'Vytvoriť účet', 'Pridať do košíka', 'Kúpiť teraz', 'Zobraziť katalóg', 'Ďalší', 'Predchádzajúci', 'Zrušiť', 'OK', 'Zavrieť', 'Dostupné', 'Vypredané', 'Cena', 'Spolu', 'Doprava', 'WhatsApp', 'Menu', 'Obchod', 'Nastavenia', 'Dokončiť objednávku'],
    sl: ['Domov', 'Katalog', 'Storitve', 'O nas', 'Kontakt', 'Moj račun', 'Priljubljene', 'Voziček', 'Iskanje', 'Prijava', 'Odjava', 'Ustvari račun', 'Dodaj v voziček', 'Kupi zdaj', 'Ogled kataloga', 'Naslednja', 'Prejšnja', 'Prekliči', 'V redu', 'Zapri', 'Na voljo', 'Razprodano', 'Cena', 'Skupaj', 'Dostava', 'WhatsApp', 'Meni', 'Trgovina', 'Nastavitve', 'Zaključi naročilo'],
    fi: ['Etusivu', 'Luettelo', 'Palvelut', 'Tietoja meistä', 'Yhteystiedot', 'Oma tili', 'Suosikit', 'Ostoskori', 'Hae', 'Kirjaudu sisään', 'Kirjaudu ulos', 'Luo tili', 'Lisää ostoskoriin', 'Osta nyt', 'Katso luettelo', 'Seuraava', 'Edellinen', 'Peruuta', 'OK', 'Sulje', 'Saatavilla', 'Loppuunmyyty', 'Hinta', 'Yhteensä', 'Toimitus', 'WhatsApp', 'Valikko', 'Kauppa', 'Asetukset', 'Viimeistele tilaus'],
    sv: ['Hem', 'Katalog', 'Tjänster', 'Om oss', 'Kontakt', 'Mitt konto', 'Favoriter', 'Varukorg', 'Sök', 'Logga in', 'Logga ut', 'Skapa konto', 'Lägg i varukorg', 'Köp nu', 'Visa katalog', 'Nästa', 'Föregående', 'Avbryt', 'OK', 'Stäng', 'Tillgänglig', 'Slutsåld', 'Pris', 'Totalt', 'Frakt', 'WhatsApp', 'Meny', 'Butik', 'Inställningar', 'Slutför beställning'],
    vi: ['Trang chủ', 'Danh mục', 'Dịch vụ', 'Về chúng tôi', 'Liên hệ', 'Tài khoản của tôi', 'Yêu thích', 'Giỏ hàng', 'Tìm kiếm', 'Đăng nhập', 'Đăng xuất', 'Tạo tài khoản', 'Thêm vào giỏ', 'Mua ngay', 'Xem danh mục', 'Tiếp theo', 'Trước đó', 'Hủy', 'OK', 'Đóng', 'Còn hàng', 'Hết hàng', 'Giá', 'Tổng cộng', 'Giao hàng', 'WhatsApp', 'Menu', 'Cửa hàng', 'Tùy chọn', 'Hoàn tất đơn hàng'],
    tr: ['Ana sayfa', 'Katalog', 'Hizmetler', 'Hakkımızda', 'İletişim', 'Hesabım', 'Favoriler', 'Sepet', 'Ara', 'Giriş yap', 'Çıkış yap', 'Hesap oluştur', 'Sepete ekle', 'Şimdi satın al', 'Kataloğu gör', 'Sonraki', 'Önceki', 'İptal', 'Tamam', 'Kapat', 'Stokta', 'Tükendi', 'Fiyat', 'Toplam', 'Kargo', 'WhatsApp', 'Menü', 'Mağaza', 'Tercihler', 'Siparişi tamamla'],
    el: ['Αρχική', 'Κατάλογος', 'Υπηρεσίες', 'Σχετικά', 'Επικοινωνία', 'Ο λογαριασμός μου', 'Αγαπημένα', 'Καλάθι', 'Αναζήτηση', 'Σύνδεση', 'Αποσύνδεση', 'Δημιουργία λογαριασμού', 'Προσθήκη στο καλάθι', 'Αγορά τώρα', 'Προβολή καταλόγου', 'Επόμενο', 'Προηγούμενο', 'Άκυρο', 'OK', 'Κλείσιμο', 'Διαθέσιμο', 'Εξαντλημένο', 'Τιμή', 'Σύνολο', 'Αποστολή', 'WhatsApp', 'Μενού', 'Κατάστημα', 'Προτιμήσεις', 'Ολοκλήρωση παραγγελίας'],
    bg: ['Начало', 'Каталог', 'Услуги', 'За нас', 'Контакт', 'Моят профил', 'Любими', 'Количка', 'Търсене', 'Вход', 'Изход', 'Създай профил', 'Добави в количката', 'Купи сега', 'Виж каталога', 'Следващ', 'Предишен', 'Отказ', 'OK', 'Затвори', 'Налично', 'Изчерпано', 'Цена', 'Общо', 'Доставка', 'WhatsApp', 'Меню', 'Магазин', 'Настройки', 'Завърши поръчката'],
    ru: ['Главная', 'Каталог', 'Услуги', 'О нас', 'Контакты', 'Мой аккаунт', 'Избранное', 'Корзина', 'Поиск', 'Войти', 'Выйти', 'Создать аккаунт', 'Добавить в корзину', 'Купить сейчас', 'Посмотреть каталог', 'Далее', 'Назад', 'Отмена', 'ОК', 'Закрыть', 'В наличии', 'Нет в наличии', 'Цена', 'Итого', 'Доставка', 'WhatsApp', 'Меню', 'Магазин', 'Настройки', 'Оформить заказ'],
    he: ['דף הבית', 'קטלוג', 'שירותים', 'אודותינו', 'צור קשר', 'החשבון שלי', 'מועדפים', 'עגלה', 'חיפוש', 'התחברות', 'התנתקות', 'יצירת חשבון', 'הוסף לעגלה', 'קנה עכשיו', 'הצג קטלוג', 'הבא', 'הקודם', 'ביטול', 'אישור', 'סגור', 'זמין', 'אזל מהמלאי', 'מחיר', 'סה"כ', 'משלוח', 'WhatsApp', 'תפריט', 'חנות', 'העדפות', 'השלם הזמנה'],
    ar: ['الرئيسية', 'الكتالوج', 'الخدمات', 'من نحن', 'اتصل بنا', 'حسابي', 'المفضلة', 'السلة', 'بحث', 'تسجيل الدخول', 'تسجيل الخروج', 'إنشاء حساب', 'أضف إلى السلة', 'اشتر الآن', 'عرض الكتالوج', 'التالي', 'السابق', 'إلغاء', 'موافق', 'إغلاق', 'متوفر', 'نفد المخزون', 'السعر', 'الإجمالي', 'الشحن', 'WhatsApp', 'القائمة', 'المتجر', 'الإعدادات', 'إتمام الطلب'],
    hi: ['होम', 'कैटलॉग', 'सेवाएँ', 'हमारे बारे में', 'संपर्क', 'मेरा खाता', 'पसंदीदा', 'कार्ट', 'खोजें', 'साइन इन करें', 'साइन आउट करें', 'खाता बनाएँ', 'कार्ट में जोड़ें', 'अभी खरीदें', 'कैटलॉग देखें', 'अगला', 'पिछला', 'रद्द करें', 'ठीक है', 'बंद करें', 'उपलब्ध', 'स्टॉक में नहीं', 'मूल्य', 'कुल', 'डिलीवरी', 'WhatsApp', 'मेनू', 'स्टोर', 'प्राथमिकताएँ', 'ऑर्डर पूरा करें'],
    zh: ['首页', '目录', '服务', '关于我们', '联系我们', '我的账户', '收藏夹', '购物车', '搜索', '登录', '退出登录', '创建账户', '加入购物车', '立即购买', '查看目录', '下一页', '上一页', '取消', '确定', '关闭', '有货', '已售罄', '价格', '总计', '配送', 'WhatsApp', '菜单', '商店', '首选项', '完成订单'],
    ja: ['ホーム', 'カタログ', 'サービス', '会社概要', 'お問い合わせ', 'マイアカウント', 'お気に入り', 'カート', '検索', 'ログイン', 'ログアウト', 'アカウント作成', 'カートに追加', '今すぐ購入', 'カタログを見る', '次へ', '前へ', 'キャンセル', 'OK', '閉じる', '在庫あり', '売り切れ', '価格', '合計', '配送', 'WhatsApp', 'メニュー', 'ストア', '設定', '注文を確定'],
  };
  /* Paquetes EXTRA por idioma: cadenas de la tienda fuera del nucleo.
     Se completan por tandas; si falta una cadena se usa el diccionario EN y luego el original. */
  const EXTRA = {
    zh: {
      'Catálogo completo': '完整目录',
      'Precios y stock del inventario real. La disponibilidad se valida antes de confirmar el pedido.': '真实库存的价格与库存。确认订单前会核实可用性。',
      'Búsqueda avanzada': '高级搜索',
      'Búsqueda avanzada con filtros': '带筛选的高级搜索',
      'Filtros': '筛选',
      'Búsqueda': '搜索',
      'Relevancia': '相关性',
      'Menor precio': '价格从低到高',
      'Mayor precio': '价格从高到低',
      'Nombre A–Z': '名称 A–Z',
      'Novedades': '最新',
      'Mayor stock': '库存最多',
      'Solo con stock': '仅显示有货',
      'Solo con foto real': '仅显示实拍图',
      'Marca, modelo o código': '品牌、型号或代码',
      'Todas las categorías': '所有分类',
      'Buscar productos, marcas, modelos…': '搜索产品、品牌、型号…',
      'Buscar productos': '搜索产品',
      'Rango de precio': '价格范围',
      'Aplicar precio': '应用价格',
      'Limpiar filtros': '清除筛选',
      'Ordenar por': '排序方式',
      'Disponibilidad': '可用性',
      'Categorías': '分类',
      'Envíos a domicilio': '送货上门',
      'Stock y precios reales': '真实库存与价格',
      'Entrar': '登录',
      'Página': '页面',
      'Cargando catálogo…': '正在加载目录…',
      'Menú': '菜单',
      'producto(s) · página # de #': '个产品 · 第 # 页，共 # 页',
      '# producto(s) · página # de #': '# 个产品 · 第 # 页，共 # 页',
      'página # de #': '第 # 页，共 # 页'
    }
  };
  const PACKS = {};
  Object.keys(PACKS_RAW).forEach(function (code) {
    PACKS[code] = {};
    CORE_KEYS.forEach(function (k, i) { const v = PACKS_RAW[code][i]; if (v) PACKS[code][norm(CORE_ES[i])] = v; });
  });
  Object.keys(EXTRA).forEach(function (code) {
    PACKS[code] = PACKS[code] || {};
    Object.keys(EXTRA[code]).forEach(function (k) { PACKS[code][norm(k)] = EXTRA[code][k]; });
  });

  function getLang() {
    try { const v = localStorage.getItem(LS_KEY); if (v && LANGS[v]) return v; } catch {}
    return 'es';
  }
  let lang = getLang();
  const listeners = new Set();

  /* ------------------------------------------------------------------
     Traduccion automatica de respaldo (MT) para textos sin traduccion
     manual en el idioma elegido. Solo envia texto PUBLICO de la
     interfaz (nunca datos de formularios ni de usuarios), cachea cada
     frase en localStorage y actualiza la pagina sin recargar.
     ------------------------------------------------------------------ */
  const MT_SEP = '\n\u00a7\u00a7\n';
  const MT_CODE = { zh: 'zh-CN' };
  const mt = { cache: {}, queue: new Map(), busy: false, reqs: 0, version: 0, enabled: true };
  function mtDisabled() {
    try { if (localStorage.getItem('galax_mt_off') === '1') return true; } catch (e) {}
    return !mt.enabled || !navigator.onLine || lang === 'es';
  }
  function mtLoad(l) {
    try { return JSON.parse(localStorage.getItem('galax_mt_' + l) || '{}') || {}; } catch (e) { return {}; }
  }
  function mtSave() {
    try {
      const keys = Object.keys(mt.cache);
      if (keys.length > 1500) { keys.slice(0, 500).forEach(function (k) { delete mt.cache[k]; }); }
      localStorage.setItem('galax_mt_' + lang, JSON.stringify(mt.cache));
    } catch (e) {}
  }
  function mtSkip(s) {
    if (!s || s.length > 240) return true;
    if (!/[A-Za-z\u00c0-\u024f]/.test(s)) return true;                    // solo numeros/simbolos
    if (/^(S\/ ?[\d.,]+|PEN ?S\/ ?[\u00b7-]? ?USD ?\$?)$/.test(s.trim())) return true; // precios
    return false;
  }
  function mtQueue(key, value) {
    if (mtSkip(value)) return;
    if (mt.cache[key] !== undefined) return;
    if (!mt.queue.has(key)) mt.queue.set(key, value);
    if (!mt.busy && !mt.timer) mt.timer = setTimeout(function () { mt.timer = 0; mtFlush(); }, 250);
  }
  function mtStore(key, translated) {
    if (!translated || translated === key) return;
    mt.cache[key] = translated;
    mt.version++;
    mtSave();
  }
  async function mtRequest(text) {
    const tl = MT_CODE[lang] || lang;
    try {
      const u = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=es&tl=' + encodeURIComponent(tl) + '&dt=t&q=' + encodeURIComponent(text);
      const r = await fetch(u);
      if (r.ok) {
        const j = await r.json();
        const out = (j && j[0] && j[0].map) ? j[0].map(function (seg) { return seg && seg[0] ? seg[0] : ''; }).join('') : '';
        if (out && out.trim()) return out.trim();
      }
    } catch (e) {}
    try {
      const u2 = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=' + encodeURIComponent('es|' + tl);
      const r2 = await fetch(u2);
      const j2 = await r2.json();
      const out2 = j2 && j2.responseData && j2.responseData.translatedText;
      if (out2 && !/QUERY LENGTH LIMIT|MYMEMORY WARNING|INVALID/i.test(out2)) return out2;
    } catch (e) {}
    return null;
  }
  function mtFlush() {
    if (mt.busy || mtDisabled() || mt.reqs >= 90) return;
    const batch = [];
    let len = 0;
    for (const entry of mt.queue) {
      const add = entry[1].length + MT_SEP.length;
      if (batch.length && len + add > 460) break;
      batch.push(entry);
      len += add;
      if (batch.length >= 8) break;
    }
    if (!batch.length) return;
    batch.forEach(function (e) { mt.queue.delete(e[0]); });
    const joined = batch.map(function (e) { return e[1]; }).join(MT_SEP);
    mt.busy = true;
    mt.reqs++;
    mtRequest(joined).then(function (res) {
      if (!res) return;
      if (batch.length === 1) { mtStore(batch[0][0], res); return; }
      const parts = res.split(/\s*\u00a7\u00a7\s*/).map(function (s) { return s.trim(); });
      if (parts.length === batch.length) {
        batch.forEach(function (e, i) { mtStore(e[0], parts[i]); });
      }
    }).catch(function () {}).finally(function () {
      mt.busy = false;
      if (mt.queue.size) setTimeout(mtFlush, 380);
      else {
        apply(document.body);
      }
    });
  }

  function lookupWithPattern(map, key) {
    if (!map) return undefined;
    if (map[key] !== undefined) return map[key];
    const nums = key.match(/\d+/g);
    if (!nums) return undefined;
    const tpl = map[key.replace(/\d+/g, '#')];
    if (tpl === undefined) return undefined;
    let i = 0;
    return String(tpl).replace(/#/g, function () { return i < nums.length ? nums[i++] : '#'; });
  }

  function t(str) {
    const key = norm(str);
    if (!key) return str;
    if (lang === 'es') return str;
    const fromPack = lookupWithPattern(PACKS[lang], key);
    if (fromPack !== undefined) return fromPack;
    const fromDict = lookupWithPattern(LOOKUP, key);
    if (fromDict !== undefined) return fromDict;
    if (mt.cache[key] !== undefined) return mt.cache[key];
    if (!mtDisabled()) mtQueue(key, String(str));
    return str;
  }

  function translateValue(value) {
    if (lang === 'es') return value;
    const key = norm(value);
    const fromPack = lookupWithPattern(PACKS[lang], key);
    if (fromPack !== undefined) return fromPack;
    const fromDict = lookupWithPattern(LOOKUP, key);
    if (fromDict !== undefined) return fromDict;
    if (mt.cache[key] !== undefined) return mt.cache[key];
    if (!mtDisabled()) mtQueue(key, String(value));
    return value;
  }

  function applyToNode(node) {
    if (!node || node.nodeType !== 3) return;
    if (node.parentElement && /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE)$/.test(node.parentElement.tagName)) return;
    if (node.parentElement && node.parentElement.closest && node.parentElement.closest('.gx-lang')) return;
    // Todo el texto visible se traduce (incluidos titulos de producto); mtSkip ya protege numeros y precios.
    // Excepcion: los mensajes que escribe el propio usuario en el chat se dejan intactos.
    if (node.parentElement && node.parentElement.closest && node.parentElement.closest('.airi-msg.user')) return;
    if (node.__gxLang === lang && node.__gxMt === mt.version) return;
    if (node.__gxOrig === undefined) node.__gxOrig = node.nodeValue;
    const next = translateValue(node.__gxOrig);
    if (node.nodeValue !== next) node.nodeValue = next;
    node.__gxLang = lang;
    node.__gxMt = mt.version;
  }

  const ATTRS = ['placeholder', 'aria-label', 'title', 'value'];
  function applyToElement(el) {
    if (!el || el.nodeType !== 1) return;
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE)$/.test(el.tagName)) return;
    if (el.closest && el.closest('.gx-lang')) return;
    ATTRS.forEach((attr) => {
      if (!el.hasAttribute(attr)) return;
      const storeKey = '__gxOrig_' + attr;
      if (el[storeKey] === undefined) el[storeKey] = el.getAttribute(attr);
      const next = translateValue(el[storeKey]);
      if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
    });
    // data-i18n explícito
    const di = el.getAttribute('data-i18n');
    if (di) {
      const storeKey = '__gxOrig_html';
      if (el[storeKey] === undefined) el[storeKey] = el.innerHTML;
      // Solo traduce si el contenido es texto plano conocido; si no, deja el original.
      const plain = norm(el.textContent);
      const translated = translateValue(plain);
      if (translated !== plain && el.childNodes.length === 1 && el.firstChild.nodeType === 3) {
        el.firstChild.nodeValue = translated;
      }
    }
  }

  function apply(root) {
    const scope = root && root.nodeType ? root : document.body;
    if (!scope) return;
    if (scope.nodeType === 3) { applyToNode(scope); return; }
    if (scope.nodeType === 1) applyToElement(scope);
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) applyToNode(n);
    const els = scope.querySelectorAll ? scope.querySelectorAll('*') : [];
    for (let i = 0; i < els.length; i++) applyToElement(els[i]);
  }

  function setLang(next, opts) {
    if (!LANGS[next]) next = 'es';
    if (next === lang && !opts || (next === lang && opts && !opts.force)) {
      if (next === lang) { try { localStorage.setItem(LS_KEY, next); } catch {} return; }
    }
    lang = next;
    mt.cache = mtLoad(lang);
    mt.queue.clear();
    mt.version++;
    try { localStorage.setItem(LS_KEY, lang); } catch {}
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', (lang === 'he' || lang === 'ar') ? 'rtl' : 'ltr');
    apply(document.documentElement);
    renderSwitcher();
    document.dispatchEvent(new CustomEvent('galax:lang', { detail: { lang } }));
    window.dispatchEvent(new CustomEvent('galax:lang', { detail: { lang } }));
  }

  /* Selector ES/EN */
  let switcher = null;
  function renderSwitcher() {
    if (!switcher) return;
    switcher.querySelectorAll('button[data-lang]').forEach((b) => {
      const active = b.getAttribute('data-lang') === lang;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    const btnFlag = switcher.querySelector('.gx-lang-btn .gx-flag');
    if (btnFlag && LANGS[lang] && LANGS[lang].flag) btnFlag.src = LANGS[lang].flag;
  }
  function closeLangMenu() {
    if (!switcher) return;
    const menu = switcher.querySelector('.gx-lang-menu');
    const btn = switcher.querySelector('.gx-lang-btn');
    if (menu) menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
    switcher.classList.remove('is-open');
  }
  function toggleLangMenu() {
    if (!switcher) return;
    const menu = switcher.querySelector('.gx-lang-menu');
    const btn = switcher.querySelector('.gx-lang-btn');
    if (!menu) return;
    const willOpen = menu.hidden;
    menu.hidden = !willOpen;
    if (btn) btn.setAttribute('aria-expanded', String(willOpen));
    switcher.classList.toggle('is-open', willOpen);
  }
  function buildSwitcher() {
    const wrap = document.createElement('div');
    wrap.className = 'gx-lang';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Idioma / Language');
    wrap.innerHTML =
      '<button type="button" class="gx-lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="Cambiar idioma">' +
        '<span class="gx-lang-label">Idioma:</span>' +
        flagImg(lang, 18) +
        '<svg class="gx-lang-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
      '</button>' +
      '<div class="gx-lang-menu" hidden>' +
        LANG_ORDER.map(function (code) {
          return '<button type="button" data-lang="' + code + '" aria-label="' + LANGS[code].name + '">' + flagImg(code, 20) + '<span>' + LANGS[code].name + '</span></button>';
        }).join('') +
      '</div>';
    wrap.addEventListener('click', (e) => {
      const langBtn = e.target.closest('button[data-lang]');
      if (langBtn) { setLang(langBtn.getAttribute('data-lang')); closeLangMenu(); return; }
      if (e.target.closest('.gx-lang-btn')) { toggleLangMenu(); }
    });
    document.addEventListener('click', (e) => { if (switcher && !switcher.contains(e.target)) closeLangMenu(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLangMenu(); });
    return wrap;
  }
  function mount() {
    if (switcher && document.contains(switcher)) return switcher;
    // Estático: .topbar-inner ; Storefront docs: .gx-topbar-inner
    const hosts = [
      document.querySelector('.topbar-inner'),
      document.querySelector('.gx-topbar-inner'),
      document.querySelector('.gx-topbar-right'),
      document.querySelector('.topbar-right')
    ].filter(Boolean);
    if (!hosts.length) return null;
    const host = hosts[0];
    // Evita duplicados
    host.querySelectorAll('.gx-lang').forEach((n) => n.remove());
    switcher = buildSwitcher();
    // Insertar al final del host (o antes del primer grupo derecho si existe)
    const right = host.querySelector('.topbar-group:last-child, .gx-topbar-right, .topbar-right');
    if (right && right.parentElement === host) host.insertBefore(switcher, right);
    else host.appendChild(switcher);
    renderSwitcher();
    return switcher;
  }

  /* Estilos mínimos inyectados */
  function injectStyles() {
    if (document.getElementById('gx-i18n-style')) return;
    const style = document.createElement('style');
    style.id = 'gx-i18n-style';
    style.textContent =
      '.gx-lang{position:relative;display:inline-flex;align-items:center}' +
      '.gx-lang-btn{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);color:inherit;font:inherit;font-size:.72rem;font-weight:700;letter-spacing:.04em;padding:5px 11px;border-radius:999px;cursor:pointer;opacity:.95;white-space:nowrap;line-height:1}' +
      '.gx-lang-btn:hover,.gx-lang-btn[aria-expanded="true"],.gx-lang.is-open .gx-lang-btn{opacity:1;border-color:#22d3ee}' + '.gx-lang-btn .gx-flag{margin:0 2px}' +
      '.gx-lang-btn svg{width:13px;height:13px;flex:none}' +
      '.gx-lang-caret{transition:transform .18s ease}' +
      '.gx-lang.is-open .gx-lang-caret{transform:rotate(180deg)}' +
      '.gx-lang-menu{position:absolute;top:calc(100% + 6px);right:0;min-width:220px;max-height:430px;overflow-y:auto;background:#262626;border:1px solid rgba(255,255,255,.10);border-radius:10px;padding:6px;display:flex;flex-direction:column;gap:1px;box-shadow:0 14px 34px rgba(0,0,0,.55);z-index:80}' +
      '.gx-lang-menu[hidden]{display:none}' +
      '.gx-lang-menu button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:0;color:#f2f2f2;font:inherit;font-size:.82rem;font-weight:700;padding:7px 10px;border-radius:7px;cursor:pointer;opacity:.92}' +
      '.gx-lang-menu button:hover{background:rgba(255,255,255,.10);opacity:1}' + '.gx-flag{flex:none;border-radius:2px;box-shadow:0 0 0 1px rgba(255,255,255,.22);object-fit:cover}' +
      '.gx-lang-menu button.is-active{color:#22d3ee;opacity:1}' +
      '@media (max-width:767px){.gx-lang-btn{padding:6px 9px;font-size:.68rem}.gx-lang-menu{right:auto;left:0;min-width:190px;max-height:60vh}}';
    document.head.appendChild(style);
  }

  /* Observador para contenido dinámico (SPA, carritos, búsquedas) */
  let observer = null;
  function startObserver() {
    if (observer || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver((mutations) => {
      if (lang === 'es') return; // en español no hay nada que traducir
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'childList') {
          for (let j = 0; j < m.addedNodes.length; j++) {
            const node = m.addedNodes[j];
            if (node.nodeType === 1 && node.classList && node.classList.contains('gx-lang')) continue;
            apply(node);
          }
        } else if (m.type === 'characterData') {
          applyToNode(m.target);
        }
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  function init() {
    injectStyles();
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', (lang === 'he' || lang === 'ar') ? 'rtl' : 'ltr');
    apply(document.documentElement);
    mount();
    startObserver();
    // Reintentar montaje cuando el header se renderice después (SPA / core.js)
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => { if (!switcher || !document.contains(switcher)) mount(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    }
    document.addEventListener('galax:ready', () => { apply(document.body); mount(); });
    document.addEventListener('galax:lang', () => { apply(document.body); });
  }

  window.GALAX_I18N = {
    lang: () => lang,
    setLang,
    t,
    apply,
    mount,
    init,
    dict: DICT
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
