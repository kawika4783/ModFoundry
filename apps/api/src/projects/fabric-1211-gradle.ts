/** Pinned toolchain for the Java 1.21.1 Fabric candidate. Keep CI fixtures and exports on the same files. */
export const fabric1211GradleFiles = {
  'settings.gradle': `pluginManagement {
    repositories {
        maven { url = 'https://maven.fabricmc.net/' }
        gradlePluginPortal()
    }
}
rootProject.name = 'modfoundry-generated'
`,
  'build.gradle': `plugins { id 'fabric-loom' version '1.7.4' }

version = '1.0.0'
group = 'com.modfoundry.generated'

base { archivesName = 'modfoundry-generated' }

dependencies {
    minecraft 'com.mojang:minecraft:1.21.1'
    mappings 'net.fabricmc:yarn:1.21.1+build.3:v2'
    modImplementation 'net.fabricmc:fabric-loader:0.16.14'
}

tasks.withType(JavaCompile).configureEach { it.options.release = 21 }
`,
} as const;
